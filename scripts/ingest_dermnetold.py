#!/usr/bin/env python3
"""
Ingest the local dermnetold/ Kaggle dataset into dev-only seed JSON.

This dataset is copyrighted (see IMAGES.md §Tier 4). All resulting image rows
are tagged display_mode='dev_only' and status='pending' — they must never be
shipped to production. The Next.js dev-image API route reads these paths from
DEV_IMAGES_PATH and only serves them when NODE_ENV=development.

The 23 dermnetold folders are BROAD buckets, not specific conditions. We create
one "devdemo" condition per folder with a cleaned display name — useful as a
visual scaffold while you write the real 75 MVP conditions.

Usage:
    python3 scripts/ingest_dermnetold.py \\
        --root ../../DermData/dermnetold \\
        --out-dir seeds/
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any


# Map dermnetold folder names to (slug, cleaned display name, approximate MVP links).
# The approx_mvp_slugs field lists canonical conditions within this bucket — used
# to hint the UI that these images could cross-link to real condition pages once
# manual per-image tagging happens.
FOLDER_MAP: dict[str, dict[str, Any]] = {
    "Acne and Rosacea Photos": {
        "slug": "devdemo-acne-rosacea",
        "name": "Acne & rosacea (dev bucket)",
        "approx_mvp_slugs": ["acne-vulgaris", "rosacea", "perioral-dermatitis"],
    },
    "Actinic Keratosis Basal Cell Carcinoma and other Malignant Lesions": {
        "slug": "devdemo-ak-bcc",
        "name": "AK, BCC & malignant lesions (dev bucket)",
        "approx_mvp_slugs": ["actinic-keratosis", "basal-cell-carcinoma", "squamous-cell-carcinoma"],
    },
    "Atopic Dermatitis Photos": {
        "slug": "devdemo-atopic-dermatitis",
        "name": "Atopic dermatitis (dev bucket)",
        "approx_mvp_slugs": ["atopic-dermatitis"],
    },
    "Bullous Disease Photos": {
        "slug": "devdemo-bullous",
        "name": "Bullous diseases (dev bucket)",
        "approx_mvp_slugs": ["pemphigus-vulgaris", "bullous-pemphigoid"],
    },
    "Cellulitis Impetigo and other Bacterial Infections": {
        "slug": "devdemo-bacterial",
        "name": "Bacterial infections (dev bucket)",
        "approx_mvp_slugs": ["impetigo"],
    },
    "Eczema Photos": {
        "slug": "devdemo-eczema",
        "name": "Eczema (dev bucket)",
        "approx_mvp_slugs": ["atopic-dermatitis", "contact-dermatitis"],
    },
    "Exanthems and Drug Eruptions": {
        "slug": "devdemo-drug-eruption",
        "name": "Drug eruptions & exanthems (dev bucket)",
        "approx_mvp_slugs": ["morbilliform-drug-eruption", "dress", "sjs-ten"],
    },
    "Hair Loss Photos Alopecia and other Hair Diseases": {
        "slug": "devdemo-hair-loss",
        "name": "Alopecia & hair disease (dev bucket)",
        "approx_mvp_slugs": ["alopecia-areata", "ccca", "androgenetic-alopecia", "traction-alopecia"],
    },
    "Herpes HPV and other STDs Photos": {
        "slug": "devdemo-stds",
        "name": "Herpes, HPV & STIs (dev bucket)",
        "approx_mvp_slugs": ["herpes-simplex", "warts", "secondary-syphilis"],
    },
    "Light Diseases and Disorders of Pigmentation": {
        "slug": "devdemo-pigmentation",
        "name": "Pigmentation disorders (dev bucket)",
        "approx_mvp_slugs": ["melasma", "vitiligo", "post-inflammatory-hyperpigmentation"],
    },
    "Lupus and other Connective Tissue diseases": {
        "slug": "devdemo-connective-tissue",
        "name": "Lupus & connective tissue (dev bucket)",
        "approx_mvp_slugs": ["dle", "scle"],
    },
    "Melanoma Skin Cancer Nevi and Moles": {
        "slug": "devdemo-melanoma-nevi",
        "name": "Melanoma & nevi (dev bucket)",
        "approx_mvp_slugs": ["melanoma", "nevus"],
    },
    "Nail Fungus and other Nail Disease": {
        "slug": "devdemo-nail",
        "name": "Nail disease (dev bucket)",
        "approx_mvp_slugs": ["onychomycosis", "psoriatic-nail-disease"],
    },
    "Poison Ivy Photos and other Contact Dermatitis": {
        "slug": "devdemo-contact-dermatitis",
        "name": "Contact dermatitis (dev bucket)",
        "approx_mvp_slugs": ["contact-dermatitis"],
    },
    "Psoriasis pictures Lichen Planus and related diseases": {
        "slug": "devdemo-psoriasis-lp",
        "name": "Psoriasis, lichen planus & related (dev bucket)",
        "approx_mvp_slugs": ["psoriasis", "lichen-planus", "pityriasis-rosea"],
    },
    "Scabies Lyme Disease and other Infestations and Bites": {
        "slug": "devdemo-infestations",
        "name": "Scabies & infestations (dev bucket)",
        "approx_mvp_slugs": ["scabies"],
    },
    "Seborrheic Keratoses and other Benign Tumors": {
        "slug": "devdemo-benign-tumors",
        "name": "Benign tumors (dev bucket)",
        "approx_mvp_slugs": ["seborrheic-keratosis", "dermatofibroma"],
    },
    "Systemic Disease": {
        "slug": "devdemo-systemic",
        "name": "Systemic disease cutaneous signs (dev bucket)",
        "approx_mvp_slugs": ["sarcoidosis"],
    },
    "Tinea Ringworm Candidiasis and other Fungal Infections": {
        "slug": "devdemo-fungal",
        "name": "Fungal infections (dev bucket)",
        "approx_mvp_slugs": ["tinea-corporis", "tinea-capitis", "candidiasis"],
    },
    "Urticaria Hives": {
        "slug": "devdemo-urticaria",
        "name": "Urticaria (dev bucket)",
        "approx_mvp_slugs": ["urticaria"],
    },
    "Vascular Tumors": {
        "slug": "devdemo-vascular-tumors",
        "name": "Vascular tumors (dev bucket)",
        "approx_mvp_slugs": ["hemangioma", "pyogenic-granuloma"],
    },
    "Vasculitis Photos": {
        "slug": "devdemo-vasculitis",
        "name": "Vasculitis (dev bucket)",
        "approx_mvp_slugs": ["leukocytoclastic-vasculitis"],
    },
    "Warts Molluscum and other Viral Infections": {
        "slug": "devdemo-viral",
        "name": "Viral infections (dev bucket)",
        "approx_mvp_slugs": ["warts", "molluscum-contagiosum"],
    },
}


IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp"}


# Body site inference from filename keywords. Priority order: first match wins,
# so put the most specific rules first. Keeps the taxonomy aligned with the
# ISIC `anatom_site_general` vocabulary plus a 'nails' extension.
BODY_SITE_RULES: list[tuple[str, list[str]]] = [
    ("nails", ["nail", "onych", "fingernail", "toenail", "paronych"]),
    ("palms-soles", ["palm", "sole", "plantar", "volar"]),
    ("oral-genital", [
        "genital", "vulva", "penis", "scrotum", "groin", "anal", "perianal",
        "gluteal", "buttock", "perineum", "perianalherpes",
    ]),
    ("head-neck", [
        "scalp", "head", "face", "cheek", "forehead", "chin", "nose", "lip",
        "lid", "perioral", "brow", "eye", "ear", "neck", "mouth", "beard",
        "rhinophyma", "perleche", "nasolabial", "alopecia", "tinea-capitis",
        "seborrheiccap",
    ]),
    ("upper-extremity", [
        "arm", "forearm", "wrist", "hand", "finger", "elbow", "axilla",
        "antecubital", "shoulder",
    ]),
    ("lower-extremity", [
        "leg", "thigh", "knee", "shin", "calf", "popliteal", "ankle", "foot",
        "feet", "toe", "heel",
    ]),
    ("anterior-torso", ["chest", "abdom", "breast", "areol", "sternum", "umbilic"]),
    ("posterior-torso", ["back", "lumbar", "scapul"]),
]


# Folder-level defaults: used when no filename keyword matches.
FOLDER_DEFAULT_SITE: dict[str, str] = {
    "Nail Fungus and other Nail Disease": "nails",
    "Hair Loss Photos Alopecia and other Hair Diseases": "head-neck",
}


def infer_body_site(filename: str, folder_name: str) -> str | None:
    fn = filename.lower()
    for slug, keywords in BODY_SITE_RULES:
        if any(kw in fn for kw in keywords):
            return slug
    return FOLDER_DEFAULT_SITE.get(folder_name)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--root", required=True, type=Path, help="Path to dermnetold/ directory")
    ap.add_argument("--out-dir", required=True, type=Path, help="Output directory for seed JSON")
    args = ap.parse_args()

    if not args.root.exists():
        print(f"ERROR: {args.root} does not exist", file=sys.stderr)
        return 1

    args.out_dir.mkdir(parents=True, exist_ok=True)

    conditions: list[dict[str, Any]] = []
    images: list[dict[str, Any]] = []
    folder_counts: dict[str, int] = {}

    for split in ("train", "test"):
        split_dir = args.root / split
        if not split_dir.is_dir():
            continue
        for folder in sorted(split_dir.iterdir()):
            if not folder.is_dir():
                continue
            meta = FOLDER_MAP.get(folder.name)
            if not meta:
                print(f"WARN: unmapped folder {folder.name!r}, skipping", file=sys.stderr)
                continue

            # upsert condition (first time seen)
            if not any(c["slug"] == meta["slug"] for c in conditions):
                conditions.append({
                    "slug": meta["slug"],
                    "name": meta["name"],
                    "synonyms": [],
                    "icd10_codes": [],
                    "snomed_codes": [],
                    "one_liner": "Development demo bucket — copyrighted images, local only.",
                    "summary": None,
                    "status": "draft",
                    "is_dev_demo": True,
                    "approx_mvp_slugs": meta["approx_mvp_slugs"],
                    "_provenance": "dermnetold",
                })

            # list images in this folder
            for img_path in sorted(folder.iterdir()):
                if img_path.suffix.lower() not in IMAGE_EXTS:
                    continue
                # Relative path from --root, used by the dev-image API route
                rel_path = img_path.relative_to(args.root)
                body_site = infer_body_site(img_path.name, folder.name)
                images.append({
                    "storage_key": None,  # dev-only, never hosted
                    "original_filename": img_path.name,
                    "condition_slug": meta["slug"],
                    "modality": "clinical",
                    "fitzpatrick_type": "unknown",
                    "body_site_slug": body_site,
                    "caption_md": f"Dev demo image: {img_path.name} ({split} split)",
                    "patient_age_range": "unknown",
                    "source_slug_key": "dermnetold-dev",
                    "license_type": "proprietary_licensed",  # placeholder — actual status: copyrighted, dev-only
                    "attribution_text": "Dermnet (dermnet.com) — copyrighted, development use only.",
                    "source_url": None,
                    "consent_on_file": False,
                    "status": "pending",
                    "display_mode": "dev_only",
                    "external_url": None,
                    "dev_relative_path": str(rel_path),  # resolved against DEV_IMAGES_PATH
                    "split": split,
                    "alt_text": f"Development reference image from {meta['name']}",
                })
                folder_counts[meta["slug"]] = folder_counts.get(meta["slug"], 0) + 1

    # Write seeds
    (args.out_dir / "dermnetold_conditions.json").write_text(json.dumps(conditions, indent=2))
    (args.out_dir / "dermnetold_images.json").write_text(json.dumps(images, indent=2))

    # Seed the image_sources row
    source_row = [{
        "slug_key": "dermnetold-dev",
        "name": "Dermnet (dev-only)",
        "base_url": None,
        "default_license": "proprietary_licensed",
        "attribution_template": "Dermnet — development use only",
        "terms_url": None,
        "notes_md": "Copyrighted Kaggle dataset. Tier 4: local dev only, never shipped.",
    }]
    (args.out_dir / "dermnetold_image_sources.json").write_text(json.dumps(source_row, indent=2))

    # Summary
    print(f"Wrote {args.out_dir / 'dermnetold_conditions.json'}  ({len(conditions)} dev-demo conditions)")
    print(f"Wrote {args.out_dir / 'dermnetold_images.json'}  ({len(images)} images)")
    print(f"Wrote {args.out_dir / 'dermnetold_image_sources.json'}  (1 source)")
    print()
    print("Images per condition:")
    for slug, count in sorted(folder_counts.items(), key=lambda kv: -kv[1]):
        print(f"  {count:>5}  {slug}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
