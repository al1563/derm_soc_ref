# Image Sourcing Rules

Per-source licensing rules for image ingestion. One page so future contributors don't guess. When in doubt, escalate to the editorial board — do not publish.

**Golden rule:** every image in the production database must have a verifiable license row + attribution string + source URL. No image without provenance.

---

## Quick reference

| Source | Display tier | License | Attribution required | Download OK? | Notes |
|---|---|---|---|---|---|
| Wikimedia Commons | Tier 1 (host) | CC-0 / CC-BY / CC-BY-SA (per image) | Yes (unless CC-0) | Yes | Check each file's page; license varies per image |
| ISIC Archive (CC-BY subset) | Tier 1 (host) | CC-BY | Yes | Yes | Use `isic-cli`; include contributing institution |
| PubMed Central Open Access | Tier 1 (host) | CC-BY / CC-BY-NC / CC-BY-ND (per article) | Yes | Yes if CC-BY | Confirm article license; avoid ND for any adaptation |
| NIH / NCI Visuals Online | Tier 1 (host) | Mostly public domain | Courtesy credit | Yes | Confirm per-item; some third-party images are restricted |
| Own clinical photos (program IRB) | Tier 1 (host) | Institutional consent | Per protocol | Yes | Consent document key required on record |
| Atlas Dermatologico | Tier 1 (host) w/ permission | Educational use | Yes | Only with written permission | Email Dr. Samuel Freire da Silva; keep permission on file |
| Hellenic Dermatological Atlas | Tier 1 (host) w/ permission | Educational use | Yes | Only with written permission | Keep permission on file |
| DermIS / DOIA | Tier 1 (host) w/ permission | Varies | Yes | Only with written permission | Non-commercial educational; confirm terms per image |
| Skin of Color Society (partnership) | Tier 1 (host) | Per partnership agreement | Yes | Per agreement | Target resource for SoC breadth — pursue actively |
| **DermNet NZ (dermnetnz.org)** | **Tier 3 (link out only)** | Restrictive image terms | N/A (no image displayed) | **No** | Link to the page, never embed or host their images |
| **VisualDx** | **Not used in v1** | Proprietary | N/A | **No** | Requires paid institutional license (~$5K–$50K/yr); citation alone ≠ permission. Revisit year 2+ only with written contract. |
| **dermnetold Kaggle dataset** | **Tier 4 (dev only)** | Unclear/copyrighted | N/A | Personal use only | Gitignored; never deployed; for your drafting workbench only |
| Google / random web image | **Never** | Unknown | — | No | If provenance is unknown, do not use |

---

## Tier 1 — Host (default)

The image is downloaded, stored on R2, and served from our CDN. Full pipeline: EXIF strip → responsive variants → review → publish. Attribution string is rendered on the image and in the lightbox.

**Eligible sources:** any license permitting download + redistribution with attribution (CC-0, CC-BY, CC-BY-SA, public domain, explicit written permission).

**Required fields on ingest:**
- `storage_key` (R2 path)
- `license_type` (enum)
- `attribution_text` (rendered string)
- `source_id` (fk) and `source_url` (URL to the source item)
- `consent_on_file` + `consent_document_key` if identifiable patient

**Attribution format:** `"{title}" by {author}, via {source_name}, {license}`. Example: `"Psoriasis vulgaris on extensor forearm" by Bruce Blaus, via Wikimedia Commons, CC-BY 3.0`.

---

## Tier 2 — Hotlink (narrow fallback, rare)

The image is displayed via `<img src="external_url">` without being stored on our servers.

**When to use:** only when the source explicitly permits embedding AND prohibits download/redistribution. Wikimedia Commons permits both, so default Wikimedia Commons to Tier 1. Tier 2 is reserved for future sources where hotlink-only is the licensing path.

**Never** reverse-proxy, server-cache, or transform a hotlinked image — caching counts as reproduction and puts you in a worse legal position than a bare hotlink.

**Required:**
- `external_url` (the exact URL to embed)
- `attribution_text` rendered visibly
- `health_checked_at` updated by nightly cron; broken links auto-flagged

---

## Tier 3 — External link only (supplementary)

No image is embedded. A hyperlink points to the source page where the image lives. Legally always safe.

**When to use:** to add coverage beyond your hosted library. Render in a "See more images" section at the bottom of condition pages.

**Required:**
- `external_url` (the source page, not an image URL)
- `source_id` + display label ("See images on DermNet NZ")

---

## Tier 4 — Dev-only (never deployed)

Copyrighted reference material used by the author(s) while drafting. Never shipped.

**Conventions:**
- Stored outside the project repo or in a `.dev-only/` directory that is gitignored
- Served only when `NODE_ENV === 'development' && process.env.DEV_IMAGES === 'true'`
- CI build fails if any `display_mode=dev_only` row appears in a production database dump
- Not included in image counts, Fitzpatrick distribution bars, or any user-visible metric

**Current Tier 4 datasets:** `dermnetold/` (Kaggle Dermnet Skin Disease classification dataset).

---

## Special case: Wikipedia / Wikimedia Commons

Wikimedia Commons is the single biggest practical source for v1. A few specifics:

- **Each file has its own license.** Don't assume all of Commons is the same license. Check the file page.
- **CC-BY-SA "share-alike"** means any derivative works (e.g., annotated versions) must be released under CC-BY-SA too. For un-annotated use this is fine.
- **Attribution must include:** original author, title, source link, license name, and link to license text. The `attribution_text` field stores this; render it on the image card.
- **Download URL pattern:** `https://upload.wikimedia.org/wikipedia/commons/...`. Stable enough to use directly for Tier 1 download.
- **API:** use the MediaWiki API (`action=query&titles=...&prop=imageinfo`) to fetch license metadata programmatically. Don't hand-enter attribution for bulk imports.

---

## Special case: ISIC Archive

- The CC-BY subset (e.g., `derm12345_metadata_2026-04-17.csv`) is directly usable as Tier 1.
- Use the `isic-cli` Python tool to download images by ID.
- Attribution must include the contributing institution (e.g., "Imperial College London via ISIC Archive").
- Dermoscopic images only unless you specifically filter for clinical.
- No Fitzpatrick labels in ISIC metadata — must be added manually if at all; label as `unknown` by default.

---

## Never

- Scrape DermNet NZ, VisualDx, Medscape, UpToDate, textbook images, or any commercial atlas.
- Use Google image results without verified source + license.
- Use AI-generated images of disease presentations without explicit disclosure (and even then, not as diagnostic reference).
- Re-color or skin-tone-shift an existing image to manufacture SoC representation. This is a specific failure mode the SoC expert flagged: it misleads learners and is ethically wrong.
- Strip attribution to "clean up" a page. Attribution is part of the product.

---

## Audit cadence

- **Monthly:** random-sample 20 images; verify source link still resolves, license hasn't changed, attribution renders correctly.
- **Before every publish:** automated check that every image has `license_type`, `attribution_text`, `source_url`. Build fails otherwise.
- **Annually:** full re-audit of Tier 2 hotlinks (if any); purge broken ones.
- **Quarterly:** SoC representation audit — every condition should hit its minimum Fitzpatrick distribution target. Flag gaps for image sourcing.
