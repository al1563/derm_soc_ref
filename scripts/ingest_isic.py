#!/usr/bin/env python3
"""
Ingest an ISIC metadata CSV into normalized seed JSON for the derm_ref database.

Input:  ISIC metadata CSV (columns: isic_id, attribution, copyright_license,
        anatom_site_general, anatom_site_special, diagnosis_1..5,
        diagnosis_confirm_type, image_type, melanocytic, patient_id)

Output: seeds/isic_image_sources.json  (one source row: ISIC Archive)
        seeds/isic_conditions.json     (distinct conditions derived from diagnoses)
        seeds/isic_images.json         (image rows with storage_key placeholder)

The JSON shapes match schema/001_schema.sql. Conditions are created as status='draft'
with empty content — the images reference them via slug. A separate downloader
(isic-cli) fetches the actual JPEGs into data/images/originals/isic/.

Usage:
    python3 scripts/ingest_isic.py \\
        --csv ../../DermData/derm12345_metadata_2026-04-17.csv \\
        --out-dir seeds/
"""

from __future__ import annotations

import argparse
import csv
import json
import re
import sys
from collections import Counter
from pathlib import Path
from typing import Any


# -----------------------------------------------------------------------------
# Diagnosis -> canonical condition mapping.
# Maps the specific ISIC diagnosis strings (most specific available across
# diagnosis_3/4/5) to a canonical (slug, display_name, mvp_member) tuple.
# If an ISIC diagnosis isn't listed here, a slugified fallback is used.
# -----------------------------------------------------------------------------

# ISIC diagnosis string -> (slug, display_name, in_mvp_75)
CANONICAL_MAP: dict[str, tuple[str, str, bool]] = {
    "Nevus": ("nevus", "Melanocytic nevus", True),
    "Nevus, NOS, Compound": ("nevus-compound", "Compound melanocytic nevus", True),
    "Nevus, NOS, Dermal": ("nevus-dermal", "Dermal melanocytic nevus", True),
    "Nevus, NOS, Junctional": ("nevus-junctional", "Junctional melanocytic nevus", True),
    "Nevus, Atypical, Dysplastic, or Clark": ("nevus-dysplastic", "Dysplastic (Clark) nevus", True),
    "Nevus, Dysplastic": ("nevus-dysplastic", "Dysplastic (Clark) nevus", True),
    "Nevus, Blue": ("nevus-blue", "Blue nevus", False),
    "Nevus, Spitz": ("nevus-spitz", "Spitz nevus", True),
    "Lentigo simplex": ("lentigo-simplex", "Lentigo simplex", False),
    "Solar lentigo": ("solar-lentigo", "Solar lentigo", True),
    "Seborrheic keratosis": ("seborrheic-keratosis", "Seborrheic keratosis", True),
    "Basal cell carcinoma": ("basal-cell-carcinoma", "Basal cell carcinoma", True),
    "Squamous cell carcinoma, NOS": ("squamous-cell-carcinoma", "Squamous cell carcinoma, invasive", True),
    "Squamous cell carcinoma in situ": ("squamous-cell-carcinoma-in-situ", "Squamous cell carcinoma in situ", True),
    "Solar or actinic keratosis": ("actinic-keratosis", "Actinic keratosis", True),
    "Melanoma, NOS": ("melanoma", "Melanoma", True),
    "Melanoma Invasive": ("melanoma-invasive", "Melanoma, invasive", True),
    "Melanoma in situ": ("melanoma-in-situ", "Melanoma in situ", True),
    "Dermatofibroma": ("dermatofibroma", "Dermatofibroma", True),
    "Hemangioma": ("hemangioma", "Hemangioma", True),
    "Lymphangioma": ("lymphangioma", "Lymphangioma", False),
    "Angiokeratoma": ("angiokeratoma", "Angiokeratoma", False),
}


# Anatomic site mapping: ISIC -> body_site slug (seeded separately)
ANATOM_SITE_MAP: dict[str, str] = {
    "palms/soles": "palms-soles",
    "head/neck": "head-neck",
    "upper extremity": "upper-extremity",
    "lower extremity": "lower-extremity",
    "anterior torso": "anterior-torso",
    "posterior torso": "posterior-torso",
    "lateral torso": "lateral-torso",
    "oral/genital": "oral-genital",
}


def slugify(s: str) -> str:
    s = s.lower().strip()
    s = re.sub(r"[^a-z0-9]+", "-", s)
    s = re.sub(r"-+", "-", s).strip("-")
    return s or "unknown"


def pick_canonical(row: dict[str, str]) -> tuple[str, str, bool] | None:
    """
    Walk diagnosis_5 -> diagnosis_4 -> diagnosis_3 looking for the most specific
    diagnosis we recognize. Returns (slug, display_name, in_mvp) or None if we
    can't classify.
    """
    for field in ("diagnosis_5", "diagnosis_4", "diagnosis_3"):
        val = (row.get(field) or "").strip()
        if val and val in CANONICAL_MAP:
            return CANONICAL_MAP[val]
    # Fallback: use diagnosis_3 slugified, mark as unmapped
    dx3 = (row.get("diagnosis_3") or "").strip()
    if dx3:
        return (slugify(dx3), dx3, False)
    return None


def license_to_enum(raw: str) -> str:
    raw = (raw or "").strip().upper()
    mapping = {
        "CC-0": "CC0",
        "CC0": "CC0",
        "CC-BY": "CC_BY",
        "CC-BY-SA": "CC_BY_SA",
        "CC-BY-NC": "CC_BY_NC",
        "CC-BY-NC-SA": "CC_BY_NC_SA",
        "CC-BY-NC-ND": "CC_BY_NC_ND",
        "PUBLIC DOMAIN": "public_domain",
    }
    return mapping.get(raw, "CC_BY")  # ISIC is predominantly CC-BY


def build_attribution(contributor: str, license_label: str) -> str:
    contributor = (contributor or "Unknown contributor").strip()
    license_label = (license_label or "CC-BY").strip()
    return f"Image courtesy of {contributor} via ISIC Archive ({license_label})"


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--csv", required=True, type=Path, help="Path to ISIC metadata CSV")
    ap.add_argument("--out-dir", required=True, type=Path, help="Output directory for seed JSON")
    ap.add_argument("--source-name", default="ISIC Archive", help="image_sources.name value")
    ap.add_argument("--storage-prefix", default="isic/", help="R2 storage_key prefix per image")
    args = ap.parse_args()

    if not args.csv.exists():
        print(f"ERROR: CSV not found: {args.csv}", file=sys.stderr)
        return 1

    args.out_dir.mkdir(parents=True, exist_ok=True)

    # --- image_sources seed (single row) ----------------------------------------
    source_row = {
        "slug_key": "isic-archive",          # used for lookup in later joins
        "name": args.source_name,
        "base_url": "https://api.isic-archive.com/",
        "default_license": "CC_BY",
        "attribution_template": "Image courtesy of {contributor} via ISIC Archive ({license})",
        "terms_url": "https://www.isic-archive.com/terms-of-use",
        "notes_md": (
            "International Skin Imaging Collaboration dermoscopy archive. "
            "CC-BY subset used. Download via isic-cli."
        ),
    }

    # --- walk the CSV -----------------------------------------------------------
    conditions: dict[str, dict[str, Any]] = {}     # slug -> condition row
    images: list[dict[str, Any]] = []
    unmapped_counter: Counter[str] = Counter()
    classified_counter: Counter[str] = Counter()
    license_counter: Counter[str] = Counter()
    modality_counter: Counter[str] = Counter()

    with args.csv.open(newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            canonical = pick_canonical(row)
            if not canonical:
                unmapped_counter["<no diagnosis>"] += 1
                continue
            slug, name, in_mvp = canonical

            # upsert condition stub
            if slug not in conditions:
                conditions[slug] = {
                    "slug": slug,
                    "name": name,
                    "synonyms": [],
                    "icd10_codes": [],
                    "snomed_codes": [],
                    "one_liner": None,
                    "summary": None,
                    "status": "draft",
                    "in_mvp_75": in_mvp,
                    "_provenance": "isic",
                }
                classified_counter[slug] += 0
            classified_counter[slug] += 1
            if not (slug in CANONICAL_MAP.values() or any(v[0] == slug for v in CANONICAL_MAP.values())):
                # Fallback slug — surface for review
                unmapped_counter[name] += 1

            # image row
            isic_id = row["isic_id"].strip()
            image_type = (row.get("image_type") or "").strip().lower()
            modality_counter[image_type or "unknown"] += 1
            if image_type == "dermoscopic":
                modality = "dermoscopy"
            elif image_type == "histopathology":
                modality = "histopathology"
            elif image_type == "clinical":
                modality = "clinical"
            else:
                modality = "dermoscopy"  # ISIC default is dermoscopy

            license_raw = row.get("copyright_license", "CC-BY")
            license_enum = license_to_enum(license_raw)
            license_counter[license_enum] += 1

            contributor = (row.get("attribution") or "").strip()
            anatom_general = (row.get("anatom_site_general") or "").strip().lower()
            body_site_slug = ANATOM_SITE_MAP.get(anatom_general) if anatom_general else None

            images.append({
                "isic_id": isic_id,                       # lookup key
                "storage_key": f"{args.storage_prefix}{isic_id}.jpg",
                "original_filename": f"{isic_id}.jpg",
                "condition_slug": slug,                   # resolved to FK on load
                "modality": modality,
                "fitzpatrick_type": "unknown",            # ISIC does not tag this
                "body_site_slug": body_site_slug,
                "magnification": None,
                "stain": None,
                "caption_md": f"{name}. Source: ISIC {isic_id}.",
                "variant": None,
                "patient_age_range": "unknown",
                "morphology_visible": [],
                "source_slug_key": "isic-archive",
                "license_type": license_enum,
                "attribution_text": build_attribution(contributor, license_raw),
                "source_url": f"https://api.isic-archive.com/images/{isic_id}",
                "consent_on_file": False,
                "consent_document_key": None,
                "status": "pending",                      # needs human review
                "display_mode": "hosted",
                "external_url": None,
                "exif_stripped": False,
                "alt_text": f"{modality} image of {name}",
                "_isic_patient_id": row.get("patient_id"),
                "_isic_diagnosis_1": row.get("diagnosis_1"),
                "_isic_diagnosis_2": row.get("diagnosis_2"),
                "_isic_anatom_special": row.get("anatom_site_special"),
                "_isic_melanocytic": row.get("melanocytic"),
            })

    # --- write outputs ----------------------------------------------------------
    sources_path = args.out_dir / "isic_image_sources.json"
    conditions_path = args.out_dir / "isic_conditions.json"
    images_path = args.out_dir / "isic_images.json"

    sources_path.write_text(json.dumps([source_row], indent=2))
    conditions_out = sorted(conditions.values(), key=lambda c: c["slug"])
    conditions_path.write_text(json.dumps(conditions_out, indent=2))
    images_path.write_text(json.dumps(images, indent=2))

    # --- summary ----------------------------------------------------------------
    print(f"Wrote {sources_path}  ({1} source)")
    print(f"Wrote {conditions_path}  ({len(conditions_out)} conditions)")
    print(f"Wrote {images_path}  ({len(images)} images)")
    print()
    print("Condition breakdown (by image count):")
    for slug, count in Counter(img["condition_slug"] for img in images).most_common():
        in_mvp = conditions[slug].get("in_mvp_75", False)
        marker = "*" if in_mvp else " "
        print(f"  {marker} {count:>6}  {slug:<40}  {conditions[slug]['name']}")
    print()
    print("Licenses:", dict(license_counter))
    print("Image types:", dict(modality_counter))
    if unmapped_counter:
        print()
        print(f"Unmapped or fallback diagnoses ({sum(unmapped_counter.values())} images):")
        for name, count in unmapped_counter.most_common(10):
            print(f"  {count:>6}  {name!r}")
    print()
    print("* = included in 75-condition MVP list")
    return 0


if __name__ == "__main__":
    sys.exit(main())
