# Dermatology Reference App — Plan

A working plan for a dermatology reference app/website (UpToDate + VisualDx hybrid) with strong skin-of-color representation, integrated dermatopathology, and resident-first design.

---

## 1. Product summary

- **Primary persona (v1):** PGY-2 dermatology resident. Secondary: medical students on derm rotations, non-derm physicians hitting dermatologic emergencies.
- **Core promise:** Fast lookup + real learning, with skin-of-color parity baked in.
- **MVP scope:** 75 conditions done excellently (not 500 stubs). Two supporting surfaces: dermpath reaction-pattern browser + image atlas with Fitzpatrick filters.
- **Platform:** Progressive Web App (installs to phone home screen, works offline for saved conditions, one codebase).
- **Not in v1:** patient-facing features, image upload from users, AI "diagnose this photo," native iOS/Android apps, spaced repetition engine, institutional SSO.

---

## 2. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Frontend framework | **Next.js 14+ (App Router) + TypeScript** | SSR for SEO on reference content, static generation for speed on hospital Wi-Fi, strong typing for 75+ structured condition records |
| Styling | **Tailwind CSS** | No bespoke design system to maintain solo |
| Database | **Postgres** (via Neon or Supabase) | Relational data (conditions ↔ images ↔ tags) with `jsonb` for flexible content blocks |
| CMS | **Payload CMS** (self-hosted on same Postgres) | TypeScript-native, enforces your schema, clinician-friendly admin UI, version history built-in |
| Image storage | **Cloudflare R2** | Zero egress fees (matters when serving lots of images) |
| Image delivery | **Cloudflare CDN + `next/image`** with WebP/AVIF variants | Responsive, fast, automatic format negotiation |
| Search | **Meilisearch** (self-hosted) | Fast, typo-tolerant, faceted; free to start, can migrate to Algolia later |
| Histopathology viewer | **OpenSeadragon** (for zoomable tiles, v2) | Industry standard for WSI; use static images with toggleable annotation overlays in v1 |
| Hosting | **Vercel** (frontend) + **Neon** or **Supabase** (DB) + **R2** (images) | Free/cheap tiers sufficient for v1 |
| Auth (admin only for v1) | **Payload built-in auth** | Just for editorial team; no public accounts until v2 |
| Analytics | **Plausible** or **Umami** | Privacy-respecting, no GDPR/HIPAA headaches |
| Version control | **GitHub** (private repo) | Content in CMS, code in git |

---

## 3. Database schema

Postgres schema, normalized. All tables have `id uuid primary key default gen_random_uuid()`, `created_at`, `updated_at` — omitted below for brevity.

### 3.1 Core content

```
conditions
  slug                text unique      -- url-safe (e.g., "lichen-planus")
  name                text             -- canonical display name
  synonyms            text[]           -- alternative names for search
  icd10_codes         text[]
  snomed_codes        text[]
  one_liner           text             -- <200 chars, "clinic snapshot" tagline
  summary             text             -- 150-300 word overview
  status              enum[draft, in_review, published, archived]
  published_version_id uuid fk → condition_versions
  last_reviewed_at    timestamp
  next_review_due     timestamp        -- auto-set to +18 months on review

condition_versions                     -- immutable audit trail per publish
  condition_id        uuid fk
  version_number      int
  authored_by         uuid fk contributors
  reviewed_by         uuid fk contributors
  review_notes        text
  snapshot            jsonb            -- full content frozen at publish
  published_at        timestamp

condition_sections                     -- long-form content blocks per condition
  condition_id        uuid fk
  section_type        enum[epidemiology, pathophysiology, clinical_features,
                           clinical_features_soc, variants, pediatric,
                           histopathology, dif_immunofluorescence,
                           differentials, workup, treatment_first_line,
                           treatment_second_line, treatment_refractory,
                           monitoring, prognosis, pearls, red_flags,
                           patient_counseling]
  content_md          text             -- MDX/Markdown body
  display_order       int
  unique(condition_id, section_type)
```

### 3.2 Controlled vocabularies (seeded tables, not free text)

```
morphology_tags
  category   enum[primary_lesion, secondary_lesion, configuration,
                  distribution, color_descriptor, texture]
  slug       text unique
  label      text
  parent_id  uuid fk morphology_tags (self, for hierarchy)
  soc_note   text                       -- how this descriptor differs in SoC

body_sites                              -- hierarchical: Body > Head > Face > Cheek
  slug       text unique
  label      text
  parent_id  uuid fk body_sites
  laterality_applicable boolean

reaction_patterns                       -- dermpath taxonomy
  slug       text unique
  name       text                       -- e.g., "Interface dermatitis, lichenoid"
  category   enum[inflammatory, neoplastic_melanocytic,
                  neoplastic_keratinocytic, adnexal, soft_tissue,
                  deposition, infectious_histologic, vascular]
  description text
  key_features_md text
```

### 3.3 Relationships (join tables)

```
condition_morphologies
  condition_id uuid fk
  morphology_id uuid fk
  is_primary    boolean                 -- the hallmark morphology vs. variant
  typicality    enum[classic, common, occasional, rare]

condition_body_sites
  condition_id uuid fk
  body_site_id uuid fk
  typicality   enum[classic, common, occasional, rare]

condition_reaction_patterns
  condition_id uuid fk
  reaction_pattern_id uuid fk
  is_primary   boolean

condition_relations                     -- the graph: DDx, variants, mimics
  from_condition_id uuid fk
  to_condition_id   uuid fk
  relation_type     enum[differential, variant, associated_systemic,
                          mimicker, complication, landmark_association]
  notes_md          text                -- what distinguishes them
  unique(from_condition_id, to_condition_id, relation_type)
```

### 3.4 Images (the most important table)

```
images
  storage_key          text             -- R2 object key
  original_filename    text
  condition_id         uuid fk nullable -- null = general teaching image
  modality             enum[clinical, dermoscopy, histopathology, dif,
                             imaging, diagram, schematic]
  fitzpatrick_type     enum[I, II, III, IV, V, VI, unknown]
  body_site_id         uuid fk nullable
  magnification        enum[2x, 4x, 10x, 20x, 40x, 100x] nullable
  stain                enum[HE, PAS, GMS, Fite, Giemsa, Alcian,
                             MelanA, S100, HMB45, CK20, p63, Ki67,
                             other] nullable
  caption_md           text
  variant              text             -- "nummular", "inverse", "acute"
  patient_age_range    enum[infant, child, adolescent, adult, elderly, unknown]
  morphology_visible   uuid[]           -- fk array to morphology_tags shown
  source_id            uuid fk image_sources
  license_type         enum[CC0, CC_BY, CC_BY_SA, CC_BY_NC,
                             CC_BY_NC_SA, CC_BY_NC_ND, public_domain,
                             proprietary_licensed, institutional_consent,
                             contributor_owned]
  attribution_text     text             -- required for CC-BY and variants
  source_url           text
  consent_on_file      boolean          -- identifiable patient? must be true
  consent_document_key text             -- R2 path to signed consent, audit
  contributor_id       uuid fk contributors nullable
  reviewer_id          uuid fk contributors nullable
  status               enum[pending, approved, flagged, retired]
  display_mode         enum[hosted, hotlink, external_link_only, dev_only]
                                         -- hosted: on our R2 (default)
                                         -- hotlink: embed src from external URL
                                         -- external_link_only: hyperlink only, no <img>
                                         -- dev_only: visible only in local dev
  external_url         text nullable    -- required for hotlink + external_link_only
  health_checked_at    timestamp        -- last successful URL check (hotlinks only)
  exif_stripped        boolean default false
  width, height        int
  alt_text             text             -- for screen readers + SEO
  reviewed_at          timestamp

image_sources                           -- where images come from
  name                 text             -- "Wikimedia Commons", "DermNet NZ"
  base_url             text
  default_license      enum
  attribution_template text             -- "{title} by {author}, {source}, {license}"
  terms_url            text
  notes_md             text
```

### 3.5 People & editorial

```
contributors
  name           text
  credentials    text                    -- "MD", "MD, PhD", "DO"
  roles          enum[] (author, reviewer, image_contributor, editor, advisor)
  bio_md         text
  institution    text
  orcid          text
  coi_statement_md text
  headshot_image_id uuid fk images
  active         boolean

references
  condition_id        uuid fk
  section_type        enum (same as condition_sections) -- which section cited
  citation_md         text
  doi                 text
  pmid                text
  url                 text
  evidence_level      enum[A, B, C, expert_opinion, case_report, case_series]
  guideline_source    enum[AAD, EADV, BAD, WHO, NICE, other, null]
  year                int
```

### 3.6 v2 additions (sketched, not built yet)

```
quiz_items          condition_id, stem_md, image_ids[], choices jsonb,
                    correct_index, explanation_md, difficulty enum

users               (only when you add public accounts)
user_saved          user_id, condition_id, saved_at
user_quiz_history   user_id, quiz_item_id, answered_at, correct boolean
user_spaced_rep     user_id, condition_id, interval, next_due, ease_factor
```

### 3.7 Key schema decisions

- **Sections as rows, not columns.** Adding a new section type (e.g., "molecular_testing") becomes a one-line enum addition, not a schema migration.
- **Controlled vocabulary tables, not free-text tags.** Morphology, body site, reaction pattern — all as seeded tables. This is what makes a future morphology-based differential builder (v2) possible. Free-text would trap you.
- **Image metadata is first-class.** Fitzpatrick, site, modality, license all structured. This powers SoC filter bars, per-condition Fitzpatrick distribution badges, and clean attribution at scale.
- **License + consent per image, always.** No image without a license row and (if identifiable) a consent document pointer. Retrofit is brutal.
- **Version snapshots.** Every publish writes a full jsonb snapshot to `condition_versions`. Legal safety + "see what this page said in 2026" provenance.
- **Relations are typed and directional.** `differential` vs. `mimicker` vs. `variant` are different UX surfaces.

---

## 4. Image sourcing strategy

**The hard truth:** image rights are the single biggest bottleneck for this kind of project. Budget 50–60% of founder time here in year 1.

### 4.1 Realistic sources, ordered by ease

| Source | License | Ease | Notes |
|---|---|---|---|
| **Wikimedia Commons** | CC-BY / CC-BY-SA / CC0 | Easiest | Per-image license — track it. Attribution required for CC-BY. |
| **PubMed Central Open Access subset** | Varies per article | Medium | Check article license (CC-BY vs. NC vs. ND). Strong for dermpath. |
| **Atlas Dermatologico (atlasdermatologico.com.br)** | Educational use with attribution | Medium | Dr. Samuel Freire da Silva, Brazilian. Written permission recommended. |
| **Hellenic Dermatological Atlas** | Educational use with attribution | Medium | Large collection, written permission recommended. |
| **NIH/NCI Visuals Online** | Public domain mostly | Easy | Limited derm coverage but good for some entities. |
| **DermIS / DOIA** | Non-commercial educational, varies | Medium | Contact for written terms. |
| **Own clinical photos via residency program** | Institutional IRB + patient consent | Hard but essential | The best images for SoC. Requires IRB protocol — start this NOW; 6–9 month timeline. |
| **Skin of Color Society partnership** | Varies | Hard, high-value | SOCS has been actively building SoC image resources. Pitch them: trainee-built SoC-first tool. |
| **Dermpath teaching sets (academic partnerships)** | Institutional agreement | Hard | Get one academic dermpath department to share de-identified slides. |
| **VisualDx licensing** | Proprietary, paid | Very hard (for v1) | Logical Images Inc. owns these. Institutional license ~$5K–$50K/yr; individual access is not re-licensable. Citation alone ≠ permission. Treat as year 2+ stretch goal with written contract. |

### 4.2 DermNet NZ — be careful

DermNet (now dermnetnz.org) changed licensing in 2022. Text is CC-BY-NC-SA but **images have separate, more restrictive terms** and are generally *not* freely redistributable. Check current terms before using. Safer to treat DermNet as a "link out to" reference, not an image source.

### 4.3 Display tiers (how images reach the user)

Four tiers, used together. Prefer higher-tier (host) whenever the license permits.

- **Tier 1 — Host (default, preferred).** Download the image, host on R2, run through the full pipeline (EXIF strip, responsive variants, attribution stored). Applies to any source whose license permits download + redistribution (CC-0, CC-BY, CC-BY-SA, public domain, own consented photos, licensed partnerships). Most images will be Tier 1.
- **Tier 2 — Hotlink (narrow fallback).** Only for sources that explicitly permit embedding but prohibit download/redistribution. Wikimedia Commons *allows both*, so prefer Tier 1 for it; Tier 2 is reserved for future sources where hotlink-only is a valid licensing path. Requires `external_url`, nightly health-check, attribution rendered alongside. Never reverse-proxy or server-cache — that counts as reproduction and is worse than a bare hotlink.
- **Tier 3 — External link only (supplementary coverage).** Outbound hyperlink to the source page — no `<img>` tag, no reproduction. Legally always safe. Used in a "See more images" section at the bottom of each condition page pointing to DermNet NZ, DermIS, Atlas Dermatologico, etc. Adds breadth without hosting.
- **Tier 4 — Dev-only (workbench).** Local-only dataset (`dermnetold/` and similar copyrighted reference material). Lives in a gitignored directory outside the build, served only behind a dev-mode flag (`NODE_ENV=development && DEV_IMAGES=true`). Never deployed, never in the production bundle. Used by you while drafting content to pattern-match features.

The `images.display_mode` column enforces this. A CI check should fail the build if any `display_mode=hosted` row is missing `storage_key`, any `hotlink`/`external_link_only` is missing `external_url`, or any `dev_only` reaches a production environment.

### 4.4 Image pipeline (per image)

1. **Ingest** to staging bucket. CMS form requires: source, license, display_mode, attribution text, Fitzpatrick, body site, modality.
2. **EXIF strip** on upload (automated — patient metadata leaks are a HIPAA-adjacent risk even with consent).
3. **Generate** responsive variants (400/800/1600/3200 px WebP + AVIF) via `sharp`.
4. **Review** by editorial reviewer: is license valid? is attribution correct? is Fitzpatrick labeled correctly?
5. **Promote** to production bucket on approval.
6. **Attribution display**: every image shows source + license on hover and in lightbox.

### 4.5 Consent template

For any institutionally-sourced identifiable patient image, minimum consent elements: purpose (education/reference), scope (published online, no expiration unless withdrawn), AI training opt-out, right-to-withdraw mechanism, identifiability level (face vs. non-face), languages available. Written, not verbal. Your residency program's IRB/compliance office has templates — use those.

---

## 5. Content structure per condition

The "condition page" that users see, mapped to the sections in the DB:

**Above the fold (clinic-fast):**
1. Name + synonyms + ICD-10
2. One-sentence snapshot (`one_liner`)
3. **2×2 image grid** — first two tiles show Fitzpatrick I–II, next two show Fitzpatrick V–VI, side by side. This is the anti-bias design decision: SoC is not a toggle; it's default.
4. **Red-flag banner** if applicable (auto-rendered when condition has `red_flags` section or `emergency` tag): SJS/TEN, DRESS, AGEP, calciphylaxis, necrotizing fasciitis, etc.
5. First-line treatment callout (1–2 lines)
6. "Last reviewed [date] by Dr. [Name], [Credentials]"

**Collapsible sections (study depth):**
- Epidemiology
- Pathophysiology
- Clinical features
- **Skin of color morphology** (separate, prominent — not footnote): violaceous/dusky/hyperpigmented descriptors, follicular accentuation, post-inflammatory dyspigmentation framing, palpation cues
- Variants
- Pediatric presentation
- Differentials (with discriminators per competitor)
- Workup
- **Histopathology** (thumbnail in-line, opens viewer with toggleable annotations)
- Treatment (first-line → second-line → refractory, monitoring block for systemics)
- Prognosis
- Pearls & pitfalls
- Patient counseling
- References (DOI/PMID links)

**Sidebar:**
- Related conditions (typed: differential / mimicker / variant / associated)
- Reaction pattern(s) → link to pattern page
- Cross-links (e.g., "see also: pediatric atopic dermatitis")
- Fitzpatrick distribution bar for this condition's image set

---

## 6. The 75-condition MVP list

Grouped by category. Each gets the full treatment: ≥6 images with ≥30% Fitzpatrick V–VI, dermpath correlation, structured sections, named reviewer.

**Inflammatory (15):** atopic dermatitis, psoriasis, seborrheic dermatitis, contact dermatitis (allergic + irritant), lichen planus, mycosis fungoides (CTCL), DLE, SCLE, sarcoidosis, granuloma annulare, pityriasis rubra pilaris, pityriasis rosea, lichen nitidus, lichen striatus, Grover's disease

**Pigmentary (SoC-critical, 8):** melasma, post-inflammatory hyperpigmentation, post-inflammatory erythema, vitiligo, lichen planus pigmentosus, erythema dyschromicum perstans (ashy dermatosis), confluent and reticulated papillomatosis, progressive macular hypomelanosis

**Infectious (10):** tinea corporis/cruris/pedis, tinea capitis, scabies, secondary syphilis, HSV, VZV/zoster, molluscum contagiosum, warts (common, plantar, flat), impetigo, leprosy

**Neoplastic (10):** BCC (nodular, superficial, morpheaform), SCC (in situ, invasive, keratoacanthoma), melanoma (superficial spreading, nodular, acral lentiginous, lentigo maligna), actinic keratosis, seborrheic keratosis, dermatofibroma, DFSP, nevi (common, dysplastic, Spitz)

**Hair & nail (8):** CCCA, traction alopecia, alopecia areata, androgenetic alopecia, pseudofolliculitis barbae, acne keloidalis nuchae, onychomycosis, psoriatic nail disease

**High-stakes / emergencies (10):** SJS/TEN, DRESS, AGEP, erythroderma, pyoderma gangrenosum, calciphylaxis, pemphigus vulgaris, bullous pemphigoid, leukocytoclastic vasculitis, necrotizing fasciitis (recognition)

**Acne & rosacea (4):** acne vulgaris, rosacea, hidradenitis suppurativa, perioral dermatitis

**Drug eruptions (5):** morbilliform drug eruption, fixed drug eruption, urticarial drug eruption, photodistributed drug eruption, drug-induced hyperpigmentation

**Pediatric-specific (5):** infantile hemangioma, nevus sebaceus, Langerhans cell histiocytosis (basics), acropustulosis of infancy, tinea capitis (overlap with infectious)

---

## 7. Editorial model

**Before writing any content, recruit a 3-person editorial board:**
- 1 general dermatologist (breadth reviewer)
- 1 dermatopathologist (histology + correlation reviewer)
- 1 skin-of-color-focused dermatologist, ideally SOCS-affiliated (SoC content + image review)

**Per-entry flow:**
1. You draft (or AI-draft + you edit)
2. Domain reviewer signs off in CMS (name + date stored)
3. Published with reviewer byline visible
4. `next_review_due = published_at + 18 months`
5. CMS dashboard surfaces "stale" entries for re-review

**Disclaimers on every page:** "Educational reference. Not medical advice. Not a substitute for clinical judgment. Last reviewed [date]."

**COI:** Every contributor publishes a COI statement. No pharma-sponsored content in v1.

---

## 8. Roadmap

### v0 — Private alpha (weeks 1–8)
**Goal:** prove the pipeline end-to-end with 15 conditions. Audience: you + 3 co-residents.

- Infrastructure: Next.js + Payload + Postgres + R2 + Meilisearch stood up
- DB schema seeded with morphology, body site, reaction pattern taxonomies
- CMS collections defined, admin auth working
- 15 anchor conditions written (you set the voice): atopic dermatitis, psoriasis, lichen planus, CCCA, melasma, acne, SCC, BCC, melanoma, tinea, scabies, SJS/TEN, DRESS, sarcoidosis, vitiligo
- Image pipeline working (upload → EXIF strip → responsive variants → review → publish)
- 4–6 images per condition, ≥30% Fitzpatrick V–VI where available
- Condition page template (responsive, PWA-installable)
- Basic lexical search

### v1 — Public beta (months 3–9)
**Goal:** 75 conditions, real editorial board, public URL.

- Editorial board recruited, content review workflow in production
- All 75 conditions published
- Faceted search (by morphology, body site, Fitzpatrick filter on results)
- Clinico-path split view (clinical image ↔ histology side-by-side)
- Reaction-pattern browser (dermpath entry point)
- Image atlas with filters
- Offline cache via service worker for saved conditions
- "Red flag" emergency triage surface for non-derm users
- Plausible analytics
- Domain + LLC + basic disclaimer/TOS pages
- Soft launch to chief residents, SOCS, AAD resident section

### v2 — Growth (months 9–18)
**Goal:** differentiate through learning features and institutional reach.

- Morphology-based differential builder
- Quiz mode per condition (board-style vignettes)
- Spaced-repetition queue for users who sign up
- Whole-slide viewer for select high-yield histology (OpenSeadragon tiles)
- Contributor onboarding flow (residents submit images/pearls with review)
- Institutional license offering ($5–15K/program)
- First grant application (AAD, SOCS, Doris Duke)

### v3+ — Depth
- Peds derm as a full content domain
- Inpatient derm as a full content domain
- Semantic search (pgvector + embeddings)
- VisualDx licensing conversation (only if warranted)

---

## 9. Risks & mitigations

| Risk | Mitigation |
|---|---|
| Image rights blowup | Written license per image, no exceptions. Audit monthly. Carry $1M umbrella once traffic is nontrivial. |
| Scope creep | Hard cap at 75 conditions through end of PGY-3. Every "just one more feature" runs through the persona test: does a PGY-2 need this in clinic? |
| Content staleness | 18-month re-review baked into CMS from day 1. Dashboard shows stale. |
| Burnout during residency | Co-editor recruited before PGY-1. Protected research time pitch in PGY-3. |
| SoC tokenism | Minimum image standard enforced at CMS level (Fitzpatrick distribution must reach threshold before "publish" is allowed). Visible distribution bar on every condition — users see the gaps. |
| Medical-legal | Prominent disclaimers, named reviewers, version snapshots, "not medical advice" language, no dosing calculators in v1, no auto-generated ICD-10 suggestions into notes. |
| Bus factor | Schema + editorial docs in git. Co-editor has admin access. CMS exports work. |

---

## 10. Immediate next steps (before any code)

1. **Pick a name + register domain.** Short, memorable, not trademark-risky.
2. **Set up LLC** (Delaware or home state). Clean IP path for future grants/licensing.
3. **Start image pipeline conversations now** — IRB protocol at your residency program (6–9 month timeline), SOCS outreach, Atlas Dermatologico permission request. These unblock v1.
4. **Recruit editorial board.** Draft a one-pager pitch; aim for mentors at your program + one external SoC-focused dermatologist.
5. **Write consent template** with your program's compliance office.
6. **Sketch first 3 condition pages on paper** before touching code. Atopic dermatitis, CCCA, SJS/TEN — three very different archetypes will stress-test the schema.
7. **Then and only then:** `npx create-next-app`, set up Payload, wire Postgres.

---

## Open questions to decide

- **Name?** Branding affects everything downstream (domain, LLC, editorial board pitch).
- **Solo or co-editor from day 1?** Strongly recommended: co-editor (clinical peer, not technical). Editorial bandwidth is the scarce resource.
- **Open source the code?** Arguments both ways. Open source builds trust and lets programs self-host; keeps content as the moat. Closed keeps a potential commercial path clean.
- **Free forever vs. institutional license path?** Free for residents always. Institutional license for programs is the realistic sustainability model.
- **Any clinical mentors at your program who should hear about this now?** They'll be board members or write support letters for grants.
