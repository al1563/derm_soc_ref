// Hand-written editorial content for demo conditions. When we wire up a CMS,
// this file becomes database rows. For the MVP, inline TypeScript keeps the
// toolchain simple.
//
// All entries below are DEMO CONTENT — drafted without board certification,
// not clinically reviewed, not medical advice. Every entry must be re-reviewed
// by a board-certified dermatologist before being presented as authoritative.

export type EditorialSection = {
  section_type: string;
  title: string;
  body_md: string;
};

export type EditorialCondition = {
  name: string;
  synonyms?: string[];
  icd10_codes?: string[];
  one_liner: string;
  summary: string;
  reviewer: string;
  last_reviewed: string; // ISO date
  sections: EditorialSection[];
  red_flags?: string[];
  in_mvp_75?: boolean;
};

const DEMO_REVIEWER = "Demo content — not clinically reviewed";
const DEMO_DATE = "2026-04-17";

export const editorialContent: Record<string, EditorialCondition> = {
  // =========================================================================
  // ATOPIC DERMATITIS — inflammatory exemplar
  // =========================================================================
  "atopic-dermatitis": {
    name: "Atopic dermatitis",
    synonyms: ["eczema", "atopic eczema"],
    icd10_codes: ["L20.9"],
    in_mvp_75: true,
    one_liner:
      "Chronic, relapsing, pruritic inflammatory dermatosis with age-dependent morphology and prominent skin-of-color variants.",
    summary:
      "Atopic dermatitis (AD) is the most common chronic inflammatory skin disease, typically presenting in infancy with a relapsing course. Distribution and morphology shift with age. In darker skin, follicular accentuation, prurigo nodules, and prominent post-inflammatory dyspigmentation are common and often under-recognized; erythema may read as violaceous or grey-brown rather than red.",
    reviewer: DEMO_REVIEWER,
    last_reviewed: DEMO_DATE,
    red_flags: [
      "Sudden widespread vesiculation → consider eczema herpeticum (HSV superinfection) — urgent.",
      "Erythroderma with fever or systemic symptoms → admit, broad workup.",
    ],
    sections: [
      {
        section_type: "epidemiology",
        title: "Epidemiology",
        body_md:
          "Lifetime prevalence 15–20% in children, 2–10% in adults. Higher severity and prevalence in Black and Asian children in US studies. Commonly under-recognized as 'mild' in darker skin because visible erythema is attenuated — severity is driven by induration, lichenification, and pruritus impact, not color.",
      },
      {
        section_type: "pathophysiology",
        title: "Pathophysiology",
        body_md:
          "Multifactorial: filaggrin loss-of-function mutations → barrier dysfunction; type 2 immune skew (IL-4, IL-13, IL-31); skin microbiome dysbiosis (Staph aureus dominance); impaired lipid processing. IL-4/IL-13 signaling is the target of dupilumab.",
      },
      {
        section_type: "clinical_features",
        title: "Clinical features",
        body_md:
          "**Infantile (0–2y):** cheeks, scalp, extensor extremities; oozing, crusting. Diaper area spared.\n\n**Childhood (2–12y):** flexural (antecubital, popliteal), neck, wrists. Lichenification as chronicity builds.\n\n**Adolescent/adult:** flexural persists, plus hands, face, eyelids, head-and-neck variant. Prurigo and chronic hand dermatitis phenotypes.",
      },
      {
        section_type: "clinical_features_soc",
        title: "Morphology in skin of color",
        body_md:
          "Erythema is unreliable in Fitzpatrick V–VI — describe as **violaceous**, **dusky**, **hyperpigmented**, or **grey-brown**. Palpate for warmth and induration. **Follicular papular variant** is common in Black and South Asian patients and can be misread as folliculitis or miliaria. **Post-inflammatory hyperpigmentation and hypopigmentation** are part of the disease course — counsel early, do not treat as a separate cosmetic issue. **Prurigo nodules** and lichenification dominate chronic disease and contribute disproportionately to QoL impact.",
      },
      {
        section_type: "differentials",
        title: "Differential diagnosis",
        body_md:
          "- **Seborrheic dermatitis** — greasy scale, scalp/nasolabial distribution, often overlaps in infancy.\n- **Contact dermatitis** — geometric borders, history of exposure.\n- **Scabies** — burrows, family members affected, acral/genital distribution.\n- **Tinea** — annular, scaly, KOH positive.\n- **CTCL (mycosis fungoides)** — adult-onset 'eczema' unresponsive to treatment; biopsy.\n- **HIES, Wiskott-Aldrich, Netherton** — severe early-onset with systemic features.",
      },
      {
        section_type: "workup",
        title: "Workup",
        body_md:
          "Clinical diagnosis (Hanifin-Rajka or UK Working Party criteria). Consider **KOH, bacterial culture, HSV PCR** if flared. **Patch testing** for refractory cases. **Total IgE/specific IgE** rarely guides therapy. **Biopsy** only for atypical/refractory cases to rule out CTCL.",
      },
      {
        section_type: "treatment_first_line",
        title: "First-line treatment",
        body_md:
          "- **Emollients** twice daily (ceramide- or petrolatum-based; cost matters).\n- **Topical corticosteroids** potency matched to site and severity (low potency face/intertriginous; mid-to-high elsewhere; short courses).\n- **Topical calcineurin inhibitors** (tacrolimus 0.03%/0.1%, pimecrolimus 1%) — non-steroid option for face, eyelids, genital.\n- **Bathing + trigger avoidance** — lukewarm baths, gentle cleansers, identify contact triggers.\n- **Wet wraps** for flares in children.",
      },
      {
        section_type: "treatment_second_line",
        title: "Second-line / systemic treatment",
        body_md:
          "- **Dupilumab** (IL-4Rα) — first-line systemic; approved ≥6 months. Watch for conjunctivitis, head-and-neck flares.\n- **JAK inhibitors** (upadacitinib, abrocitinib, topical ruxolitinib) — rapid efficacy; screen per REMS (TB, lipids, VTE risk).\n- **Tralokinumab** (IL-13) — alternative biologic.\n- **Phototherapy** (nbUVB) — durable, steroid-sparing.\n- **Traditional immunosuppressants** (MTX, cyclosporine, MMF) — when biologics unavailable.",
      },
      {
        section_type: "prognosis",
        title: "Prognosis",
        body_md:
          "~60% of children clear by adolescence; ~40% persist into adulthood. Atopic march: AD → food allergy → asthma → allergic rhinitis. Severity and quality-of-life impact are highest in the SoC adult phenotype with prurigo/lichenification.",
      },
      {
        section_type: "pearls",
        title: "Pearls & pitfalls",
        body_md:
          "- In darker skin, 'mild erythema' can mask severe disease. Grade severity by induration, lichenification, and pruritus — not color.\n- Post-inflammatory dyspigmentation is part of AD. Address it proactively in patient counseling.\n- 'Steroid phobia' is common — address it directly; undertreatment perpetuates disease.\n- Sudden monomorphic vesicles: think eczema herpeticum, treat empirically.\n- Adult 'eczema' refractory to treatment → biopsy to exclude CTCL.",
      },
      {
        section_type: "patient_counseling",
        title: "Patient counseling",
        body_md:
          "Chronic condition, not curable but controllable. Daily moisturizer is the foundation. Flares expected — step up, don't start over. Post-inflammatory color changes will fade but take months. In Black and South Asian skin, follicular bumps are the disease, not a separate problem.",
      },
    ],
  },

  // =========================================================================
  // CCCA — SoC-critical primary scarring alopecia
  // =========================================================================
  "ccca": {
    name: "Central centrifugal cicatricial alopecia (CCCA)",
    synonyms: ["CCCA", "hot comb alopecia (historical)", "follicular degeneration syndrome"],
    icd10_codes: ["L66.3"],
    in_mvp_75: true,
    one_liner:
      "Primary scarring alopecia of the central scalp, disproportionately affecting Black women — early recognition is the only way to halt permanent hair loss.",
    summary:
      "CCCA is the most common primary scarring alopecia in Black women, with estimated prevalence of 5–15%. It begins at the vertex and spreads centrifugally, destroying follicular stem cells irreversibly. Early disease is subtle — central scalp shine, loss of follicular ostia, tenderness — and is frequently misattributed to styling practices or androgenetic alopecia, delaying treatment. Once scarring develops, hair is permanently lost; the clinical mandate is early recognition and aggressive anti-inflammatory treatment to halt progression.",
    reviewer: DEMO_REVIEWER,
    last_reviewed: DEMO_DATE,
    red_flags: [
      "Progressive central scalp thinning in a Black woman → assume CCCA until proven otherwise; biopsy and start treatment rather than watchful waiting.",
      "Tenderness, pruritus, or burning of central scalp with hair loss → active inflammation, prioritize anti-inflammatory therapy.",
    ],
    sections: [
      {
        section_type: "epidemiology",
        title: "Epidemiology",
        body_md:
          "Disproportionately affects women of African ancestry, with reported prevalence of **5–15%** in Black women. Typical onset 30s–50s. Rare in men and in non-Black women but does occur. Familial clustering is common; **PADI3** loss-of-function variants have been identified in a subset, supporting a genetic substrate. **CCCA is not caused by hair styling practices alone** — decades of 'hot comb' blaming stigmatized patients; styling may aggravate already-susceptible follicles but is not the primary driver.",
      },
      {
        section_type: "pathophysiology",
        title: "Pathophysiology",
        body_md:
          "Chronic sterile inflammation targets the follicular bulge (stem cell niche). Key histologic feature: **premature desquamation of the inner root sheath**, leading to disruption of the follicle and concentric lamellar fibroplasia. Over time, follicles are destroyed and replaced by fibrous tracts ('naked hair shafts' in the dermis). PADI3 dysfunction impairs hair shaft formation proteins, predisposing to inflammation. Traction, chemical relaxers, and heat can aggravate but do not alone cause CCCA.",
      },
      {
        section_type: "clinical_features",
        title: "Clinical features",
        body_md:
          "Insidious onset at the **vertex/crown**, spreading outward concentrically. **Earliest finding** is loss of follicular ostia with a shiny, atrophic central patch — easy to miss. Hair breakage and decreased density follow. Symptoms include **tenderness, pruritus, pins-and-needles, or burning** in the affected area, often preceding visible loss.\n\nOn trichoscopy: **peripilar white/grey halos**, pinpoint white dots (scarred follicles), loss of follicular ostia, variable pigmentation changes. Hair shafts may be fragmented or broken at the scalp.",
      },
      {
        section_type: "clinical_features_soc",
        title: "Morphology in skin of color",
        body_md:
          "This is fundamentally a disease recognized and defined in skin of color. Key teaching:\n\n- **Early = 'central scalp shine'** — not overt hair loss. Examine with bright light at close range; look for loss of follicular openings.\n- **Erythema is often absent** — pigmentary changes (hyperpigmented or hypopigmented rim) may be more visible than redness.\n- **Frequently co-exists with androgenetic alopecia and traction alopecia** in the same patient — don't treat as mutually exclusive.\n- **Biopsy selection matters**: take the biopsy from the **active (inflamed) peripheral zone**, not the burnt-out central scar. **Horizontal sections** allow follicle counting and identification of premature desquamation.\n- **Trichoscopy is invaluable and under-used** — honeycomb pigment network is normal in textured hair; peripilar casts and loss of ostia are the CCCA markers.\n- Patient education must address the **myth that her styling caused this** — guilt is a major barrier to treatment adherence.",
      },
      {
        section_type: "variants",
        title: "Related conditions (differentiation)",
        body_md:
          "Often overlaps with other hair disorders in the same patient:\n\n- **Traction alopecia** — marginal (temporal hairline), fringe sign. Can coexist with CCCA.\n- **Androgenetic alopecia** — diffuse central thinning, preserved ostia, no inflammation, no scarring.\n- **Acne keloidalis nuchae** — occipital/posterior neck, keloidal papules around follicles; a separate entity.\n- **Folliculitis decalvans** — tufted hairs, neutrophilic inflammation, boggy pustular lesions; different pathology.\n- **Dissecting cellulitis** — fluctuant boggy nodules, sinus tracts, often young Black men.",
      },
      {
        section_type: "differentials",
        title: "Differential diagnosis",
        body_md:
          "- **Androgenetic alopecia** — preserved follicular ostia, no scarring, no tenderness; **biopsy distinguishes**.\n- **Traction alopecia** — marginal distribution, fringe sign, history of tight styling.\n- **Lichen planopilaris (classic)** — perifollicular erythema and scale, often at frontal/vertex; biopsy shows lichenoid interface around follicle.\n- **Frontal fibrosing alopecia** — frontotemporal hairline recession, eyebrow loss.\n- **Discoid lupus erythematosus (scalp)** — erythematous scaly plaques with follicular plugging, atrophy; positive DIF.\n- **Alopecia areata (diffuse)** — non-scarring, exclamation point hairs, rapid onset.",
      },
      {
        section_type: "workup",
        title: "Workup",
        body_md:
          "- **History**: onset, rate of progression, symptoms (tenderness, pruritus), styling practices (describe without judgment), family history, medications.\n- **Exam**: full scalp with bright light, document distribution (photos for progression tracking), pull test at periphery.\n- **Trichoscopy**: loss of follicular ostia, peripilar white halos, pinpoint white dots.\n- **4 mm punch biopsy** from the **active peripheral zone** (inflamed/symptomatic area), processed for **horizontal sections**. Two biopsies are ideal: one horizontal, one vertical for DIF/etiology exclusion.\n- **Labs**: only if DLE suspected (ANA, DIF from lesional skin), or to exclude thyroid/iron in mixed presentation.",
      },
      {
        section_type: "histopathology",
        title: "Histopathology",
        body_md:
          "Classic findings (horizontal section):\n\n- **Premature desquamation of the inner root sheath** — pathognomonic; inner root sheath absent at the level of the sebaceous gland, where it should still be present.\n- **Concentric lamellar fibroplasia** — whorled fibrosis around follicles.\n- **Perifollicular lymphocytic inflammation** (active disease).\n- **Reduced total follicular density**; loss of sebaceous glands.\n- Late disease: **naked hair shafts** in the dermis (free in stroma after follicle destruction); replacement fibrosis.\n\n**Clues for the pathologist**: look at isthmus level, horizontal sections, count follicles. Vertical sections alone miss CCCA.",
      },
      {
        section_type: "treatment_first_line",
        title: "First-line treatment",
        body_md:
          "Goal: **halt progression**. Regrowth of scarred follicles is not possible. Multi-pronged, early, and aggressive.\n\n- **Topical high-potency corticosteroids** (clobetasol 0.05% solution/foam) nightly to affected area, typically 3-month courses with tapering.\n- **Intralesional triamcinolone** 2.5–5 mg/mL injected into active peripheral zone every 4–8 weeks (usually 3–6 sessions before reassessment).\n- **Oral doxycycline** 100 mg BID for 3–6 months — anti-inflammatory dose, not antibiotic target; alternative: minocycline.\n- **Topical minoxidil 5%** BID — to optimize remaining non-scarred follicles; does not reverse scarring but may improve cosmetic density.\n- **Hair care counseling** — avoid chemical relaxers and high-tension styles during active treatment; gentle detangling, low-heat drying, satin/silk bonnets; frame as protective, not punitive.",
      },
      {
        section_type: "treatment_second_line",
        title: "Second-line / refractory treatment",
        body_md:
          "- **Hydroxychloroquine** 200 mg BID — effective in a subset, ophthalmology baseline required.\n- **Methotrexate** 10–25 mg weekly with folate, for severe refractory disease with ongoing inflammation.\n- **Low-dose oral minoxidil** (0.625–2.5 mg daily) — adjunct for density; monitor BP, lower-extremity edema.\n- **JAK inhibitors** (topical ruxolitinib, oral baricitinib) — emerging evidence; consider in ongoing disease despite conventional therapy.\n- **Hair transplantation** — *only* in truly quiescent, stable disease for ≥2 years; recurrence risk in active disease is high.\n- **Camouflage strategies** — scalp micropigmentation, wigs, topical fibers — address QoL while medical therapy works.",
      },
      {
        section_type: "prognosis",
        title: "Prognosis",
        body_md:
          "Variable. Early-stage CCCA caught during active inflammation and aggressively treated often **stabilizes with preservation of remaining follicles**. Late-stage disease with extensive scarring is permanent — the affected follicles will not regrow. Progression is often slow (years to decades) but occasionally rapid. Outcomes are better for patients who engage with a dermatologist familiar with textured-hair dermatology.",
      },
      {
        section_type: "pearls",
        title: "Pearls & pitfalls",
        body_md:
          "- **Biopsy the active edge, not the burnt-out center.** The center shows end-stage scarring only.\n- **Horizontal sections are mandatory** for CCCA diagnosis — vertical alone misses it.\n- **CCCA and AGA commonly coexist** — treat both.\n- **Do not blame hair styling** as the cause — this is medically inaccurate and destroys the therapeutic relationship. Styling may contribute to already-susceptible follicles.\n- **Itch, tenderness, or burning = active inflammation** = therapeutic opportunity. Increase intensity of anti-inflammatory therapy.\n- **Photography every visit** — visual progress is subtle; parting-line photos with a ruler are invaluable.\n- **Family history matters** — ask and counsel affected relatives toward early evaluation.",
      },
      {
        section_type: "patient_counseling",
        title: "Patient counseling",
        body_md:
          "CCCA is an inflammatory condition with a genetic component. **It is not your fault, and hair care did not cause it.** Scarred areas will not regrow, but treatment can stop further loss. Treatment is long-term (months to years) and requires consistency. Hair care changes are protective, not punitive — gentle styling, reduced tension, low heat. Wigs and protective styling are valid options during treatment. Psychosocial impact is real; a support group (online communities exist) helps. Encourage affected family members to seek earlier evaluation.",
      },
    ],
  },

  // =========================================================================
  // SJS/TEN — emergency exemplar
  // =========================================================================
  "sjs-ten": {
    name: "Stevens-Johnson syndrome / Toxic epidermal necrolysis",
    synonyms: ["SJS", "TEN", "SJS/TEN overlap", "Lyell syndrome"],
    icd10_codes: ["L51.1", "L51.2", "L51.3"],
    in_mvp_75: true,
    one_liner:
      "Life-threatening drug-induced mucocutaneous reaction with full-thickness epidermal necrosis; skin pain out of proportion and dusky macules are the earliest clues — minutes matter.",
    summary:
      "SJS and TEN are severe cutaneous adverse reactions (SCARs) on a single spectrum, defined by BSA of epidermal detachment: <10% SJS, 10–30% overlap, >30% TEN. Driven by CD8+ T-cell and granulysin-mediated keratinocyte apoptosis, they typically follow a new drug exposure by 4–28 days. Mortality ranges from ~10% in SJS to >30% in TEN. Recognition hinges on painful dusky macules, mucosal involvement, Nikolsky sign, and systemic symptoms. Management is immediate drug withdrawal and transfer to a burn or specialized ICU; adjunctive immunomodulation remains controversial but cyclosporine and TNF-α inhibition have growing evidence.",
    reviewer: DEMO_REVIEWER,
    last_reviewed: DEMO_DATE,
    red_flags: [
      "Skin pain out of proportion to visible findings + any mucosal erosion → treat as SJS/TEN until excluded. Stop all non-essential drugs.",
      "Dusky or grey macules, Nikolsky sign, flaccid bullae, atypical targetoid lesions → escalate: ICU or burn unit.",
      "Fever + rash + mucosal involvement + recent new drug (4–28 days) → the triad that forces urgent evaluation.",
      "SCORTEN ≥ 3 → mortality ≥ 35%; burn unit or ICU-level care.",
    ],
    sections: [
      {
        section_type: "epidemiology",
        title: "Epidemiology",
        body_md:
          "Rare but devastating: incidence ~1–6 cases per million per year. Women slightly > men. **Markedly elevated risk in HIV-positive patients** (up to 100× baseline) and in specific HLA contexts. Children: less common; when it occurs, Mycoplasma-associated mucositis (MIRM) overlaps clinically but is now considered a distinct entity with better prognosis.",
      },
      {
        section_type: "pathophysiology",
        title: "Pathophysiology",
        body_md:
          "Drug or metabolite binds an MHC class I–restricted T-cell receptor on CD8+ cells → granulysin and Fas-ligand-mediated keratinocyte apoptosis → full-thickness epidermal necrosis. Strong **HLA associations**:\n\n- **HLA-B\\*15:02** — carbamazepine-induced SJS/TEN in Han Chinese, Southeast Asian populations. **Test before prescribing in at-risk groups.**\n- **HLA-B\\*57:01** — abacavir hypersensitivity; mandatory pre-prescription screening.\n- **HLA-B\\*58:01** — allopurinol-induced SJS/TEN, especially Han Chinese, Thai, Korean populations.\n- **HLA-A\\*31:01** — carbamazepine in European populations.\n\nCommon culprits: **sulfonamides** (TMP-SMX), **allopurinol**, **anticonvulsants** (carbamazepine, lamotrigine, phenytoin, phenobarbital), **nevirapine**, **oxicam NSAIDs** (meloxicam, piroxicam), **beta-lactams**.",
      },
      {
        section_type: "clinical_features",
        title: "Clinical features",
        body_md:
          "**Latency**: 4–28 days from first drug exposure (longer than morbilliform drug eruption at 4–14 days).\n\n**Prodrome** (1–3 days): fever, malaise, URI-like symptoms, painful/burning skin.\n\n**Eruption**: begins on the trunk/face, spreading to extremities. Initial lesions are **dusky or erythematous macules with central purpura**, often atypical targets. Lesions coalesce; **flaccid bullae** form; **Nikolsky sign** (lateral pressure → epidermal shear) develops.\n\n**Mucosal involvement**: required for diagnosis (≥2 sites in most cases). Oral erosions (hemorrhagic crusted lips, painful oral ulcers), ocular (conjunctivitis → pseudomembrane → symblepharon), genitourinary (painful urination, genital erosions), respiratory, esophageal.\n\n**Systemic**: fever 39–40°C, tachycardia, hypotension, transaminitis, electrolyte derangements.",
      },
      {
        section_type: "clinical_features_soc",
        title: "Morphology in skin of color",
        body_md:
          "Recognition is **harder and frequently delayed** in Fitzpatrick V–VI — a clinically and medicolegally serious issue.\n\n- **Early erythema is attenuated or absent.** Look for **dusky, grey-purple, violaceous macules** rather than red.\n- **Skin pain out of proportion to visible findings** is a reliable cross-tonal sign — take it seriously regardless of whether erythema is visible.\n- **Nikolsky sign, flaccid bullae, and sheet-like detachment** are tone-independent physical findings — elicit them when the history raises suspicion.\n- **Mucosal erosions** (lips, oral, ocular, genital) are visible in all skin tones and must be actively examined.\n- **Dusky macules may look like bruising** in very dark skin; do not dismiss as trauma when there is also mucosal involvement and drug history.\n- **Post-inflammatory hyperpigmentation** can be severe and prolonged; counsel survivors early.\n- **Delayed presentation** is a documented disparity — if dermatology consult threshold is 'red rash + mucosa,' darker-skinned patients with dusky-rather-than-red presentations will be triaged later. Adjust your threshold.",
      },
      {
        section_type: "variants",
        title: "Spectrum and related conditions",
        body_md:
          "- **SJS**: <10% BSA epidermal detachment.\n- **SJS/TEN overlap**: 10–30% BSA.\n- **TEN**: >30% BSA.\n- **Mycoplasma-induced rash and mucositis (MIRM)**: prominent mucositis with sparse cutaneous involvement; distinct from classic SJS, better prognosis.\n- **Generalized bullous fixed drug eruption**: can mimic SJS/TEN but typically lacks systemic symptoms, mucosal involvement, and shows classic recurrent locations.\n- **DRESS (drug reaction with eosinophilia and systemic symptoms)**: overlapping drug list (especially anticonvulsants, allopurinol), different phenotype (morbilliform with facial edema, eosinophilia, hepatitis, lymphadenopathy, longer latency 2–8 weeks). Can rarely coexist.",
      },
      {
        section_type: "differentials",
        title: "Differential diagnosis",
        body_md:
          "- **Erythema multiforme major** — classic targets, distal limbs, infection (HSV, Mycoplasma) more than drug; limited mucosal involvement; much lower mortality.\n- **Staphylococcal scalded skin syndrome (SSSS)** — toxin-mediated, superficial split (subcorneal), spares mucosa, typically young children.\n- **Acute generalized exanthematous pustulosis (AGEP)** — pustular, latency <4 days, fewer than 1% mortality.\n- **Generalized bullous fixed drug eruption** — recurrent pattern, less mucosal, fewer systemic features.\n- **Paraneoplastic pemphigus** — severe mucositis, associated malignancy, different pathology.\n- **Acute GvHD** (post-transplant) — diarrhea, hepatitis, skin mottling.\n- **Pemphigus vulgaris** — slower, intact blisters, distinct histology and DIF.",
      },
      {
        section_type: "workup",
        title: "Workup",
        body_md:
          "- **Drug history with specific dates** — every drug started, resumed, or dose-changed in the preceding 2 months. **Write the table yourself.**\n- **SCORTEN** on admission and day 3: Age >40 (1), Malignancy (1), HR >120 (1), Initial BSA >10% (1), BUN >28 mg/dL (1), Glucose >252 mg/dL (1), Bicarbonate <20 mEq/L (1). Score 0–1: ~3% mortality; 5+: ~90%.\n- **ALDEN score** for drug causality assessment.\n- **Skin biopsy** (including frozen section for rapid dx) — full-thickness epidermal necrosis, subepidermal split, scant dermal inflammation. Distinguishes SSSS (superficial split).\n- **Labs**: CBC, BMP, LFTs, albumin, lactate, ABG, cultures (blood, skin, urine) — but empirical antibiotics only if confirmed infection.\n- **Imaging**: CXR for aspiration/pneumonia.\n- **Consults**: dermatology (STAT), ophthalmology (within 24 h — essential for long-term vision), urology/gyn for genital involvement, ENT if airway concern.\n- **HLA testing** consideration for survivors and first-degree relatives with at-risk genotypes (B\\*15:02, B\\*58:01).",
      },
      {
        section_type: "treatment_first_line",
        title: "First-line treatment",
        body_md:
          "**Immediate:**\n\n- **Stop the culprit drug** and every other non-essential medication started in the latency window. Document reason.\n- **Transfer to a burn unit or specialized ICU** if TEN or SCORTEN ≥ 2. Early transfer correlates with lower mortality.\n- **Supportive care is the foundation:**\n  - Fluid resuscitation (less than burn formula — typically 2–3 mL/kg/%BSA/24h Parkland-modified).\n  - Electrolyte correction, nutrition (enteral preferred).\n  - Thermoregulation (warm room, warming blankets; febrile but with impaired barrier).\n  - Wound care: nonadherent dressings (e.g., nanocrystalline silver, Biobrane, petrolatum gauze); avoid sulfadiazine (cross-reaction risk with SJS/TEN-causing sulfonamides).\n  - Ophthalmologic care: amniotic membrane graft if severe; lubrication; daily eyelid sweeping.\n  - Urogenital dilator/barrier care to prevent stricture.\n  - Pain control, DVT prophylaxis, stress ulcer prophylaxis, infection surveillance.\n- **Avoid prophylactic antibiotics.** Treat only documented infection.",
      },
      {
        section_type: "treatment_second_line",
        title: "Adjunctive immunomodulation (evolving evidence)",
        body_md:
          "No single agent is universally endorsed. Decisions are case-by-case, institution-dependent:\n\n- **Cyclosporine** 3–5 mg/kg/day for 7–10 days — most consistent mortality-reduction evidence in recent cohorts.\n- **TNF-α inhibitors** (etanercept single dose, infliximab) — emerging evidence, good safety profile, increasingly used.\n- **IVIG** 2–4 g/kg total dose — historically used; evidence mixed, likely no mortality benefit at lower doses.\n- **Systemic corticosteroids** — controversial; early short course may reduce progression, but prolonged steroids increase infection risk.\n- **Plasmapheresis** — last-line, limited evidence.\n\nConsult derm + ICU + burn team. Most centers now default to **cyclosporine or TNF-α inhibitor** when adjunctive therapy is used.",
      },
      {
        section_type: "prognosis",
        title: "Prognosis and long-term sequelae",
        body_md:
          "Acute mortality tracks SCORTEN. Survivors face significant morbidity:\n\n- **Ocular**: symblepharon, dry eye, trichiasis, meibomian gland loss, visual impairment, blindness — up to 50% have chronic ocular sequelae. Lifelong ophthalmology follow-up.\n- **Mucosal**: esophageal strictures, vaginal stenosis, urethral strictures.\n- **Cutaneous**: pigmentary changes (especially PIH in SoC), scarring, nail dystrophy/loss, vitiligo.\n- **Pulmonary**: bronchiolitis obliterans (rare but devastating).\n- **Psychological**: PTSD, chronic pain syndromes.\n- **Recurrence**: occurs with re-exposure to the culprit or a cross-reactive agent. **Lifelong avoidance is mandatory.** Provide drug allergy documentation, alert bracelet, and counsel first-degree relatives.",
      },
      {
        section_type: "pearls",
        title: "Pearls & pitfalls",
        body_md:
          "- **Skin pain out of proportion to visible findings is the earliest and most tone-independent sign.** Trust it.\n- **In darker skin, look for dusky/grey rather than red.** Do not require visible erythema to escalate.\n- **Mucosa + drug + pain = admit, stop drugs, consult derm.**\n- **Every drug started in the 2 months before presentation is a suspect.** Build the timeline yourself.\n- **Biopsy (even frozen section) quickly excludes SSSS** — matters because management differs (antistaph abx vs. drug withdrawal).\n- **Do not prescribe sulfasalazine-containing wound care** — risk of cross-reactive flare.\n- **SCORTEN on day 1 and day 3** — serial scoring is more predictive than single point.\n- **Counsel about cross-reactors**: carbamazepine → phenytoin, lamotrigine, phenobarbital; sulfonamide antibiotics vs. non-antibiotic sulfonamides (less cross-reactivity than historically taught).\n- **HLA screening** (B\\*15:02, B\\*58:01, B\\*57:01) before prescribing respective drugs in at-risk populations is standard of care.",
      },
      {
        section_type: "patient_counseling",
        title: "Patient counseling",
        body_md:
          "You have had a severe drug reaction. Recovery takes weeks to months. **You must never take [culprit drug] or closely related drugs again** — this could be fatal. You will receive a written list and an alert bracelet. Long-term follow-up with dermatology, ophthalmology, and (if involved) urology/gynecology is important. Color changes in the skin will fade but may take 6–12 months or longer. Emotional recovery is also a process — ask for mental-health support; it is part of healing. First-degree relatives may share genetic susceptibility and should know this history before starting similar medications.",
      },
    ],
  },

  // =========================================================================
  // MELANOMA — dermpath-heavy, with emphasis on acral lentiginous / SoC
  // =========================================================================
  "melanoma": {
    name: "Melanoma",
    synonyms: ["cutaneous melanoma", "malignant melanoma"],
    icd10_codes: ["C43.9"],
    in_mvp_75: true,
    one_liner:
      "Malignant tumor of melanocytes; acral lentiginous is the dominant subtype in Black, Asian, and Hispanic patients — often diagnosed late, with worse prognosis stage-for-stage.",
    summary:
      "Melanoma arises from melanocytic transformation driven by UV mutagenesis in most subtypes (BRAF, NRAS, NF1) and by UV-independent mechanisms in acral, mucosal, and uveal forms (KIT, GNAQ/GNA11). Subtypes carry distinct epidemiology and prognosis. In skin of color, acral lentiginous melanoma predominates, often misattributed to trauma, fungal infection, or subungual hematoma, leading to advanced stage at diagnosis. Early recognition via total-body skin exam including palms, soles, and nail beds, combined with dermoscopy-guided full-thickness excisional biopsy, is the foundation of management. Advanced disease has been transformed by checkpoint inhibitors and targeted therapy, though disparities in access persist.",
    reviewer: DEMO_REVIEWER,
    last_reviewed: DEMO_DATE,
    red_flags: [
      "Pigmented subungual band with Hutchinson sign (pigment extending to cuticle/nail fold) → biopsy; do not watch.",
      "Persistent 'fungal nail' or 'traumatic' nail lesion unresponsive to treatment → biopsy.",
      "Rapidly enlarging nodular pigmented (or amelanotic) lesion → urgent excisional biopsy.",
      "New pigmented lesion in a Black or Asian patient on palm, sole, subungual area → acral lentiginous melanoma until proven otherwise.",
    ],
    sections: [
      {
        section_type: "epidemiology",
        title: "Epidemiology",
        body_md:
          "Incidence rising in White populations; **lower overall incidence but higher stage at presentation and worse survival** in Black and Hispanic patients. US 5-year survival: ~94% White, ~71% Black.\n\nSubtype distribution differs by ancestry:\n\n- **White populations**: superficial spreading ~70%, nodular ~15%, lentigo maligna ~10%, acral lentiginous ~2–5%.\n- **Black populations**: acral lentiginous **up to 50–70%**, often sole, subungual, palm. **Acral melanoma is not more common in Black patients — other subtypes are simply less common, so acral dominates the distribution.**\n- **Asian populations**: acral lentiginous commonly exceeds superficial spreading.\n\nMelanoma is the deadliest skin cancer; mortality has decreased with earlier detection and immune/targeted therapy.",
      },
      {
        section_type: "pathophysiology",
        title: "Pathophysiology",
        body_md:
          "**UV-driven subtypes** (superficial spreading, nodular, lentigo maligna): accumulate UV signature mutations — **BRAF V600E** (~50%), **NRAS** (~20%), **NF1** (~15%). High mutational burden underpins response to immune checkpoint blockade.\n\n**UV-independent subtypes** (acral lentiginous, mucosal, uveal): lower mutational burden; **KIT** mutations, structural rearrangements, copy-number alterations; **GNAQ/GNA11** in uveal. Less responsive to single-agent checkpoint inhibition; KIT inhibitors (imatinib) for KIT-mutated.",
      },
      {
        section_type: "clinical_features",
        title: "Clinical features",
        body_md:
          "**ABCDE** evaluation + **ugly duckling** sign:\n\n- **A**symmetry, **B**order irregularity, **C**olor variegation, **D**iameter >6 mm, **E**volution/evolving.\n- **Ugly duckling**: the lesion that looks different from the patient's other moles. Often more sensitive than individual ABCDE criteria.\n\n**Subtypes**:\n\n- **Superficial spreading**: horizontal radial growth phase, variegated color, most common overall, trunk/legs.\n- **Nodular**: rapid vertical growth, often pigmented-black or amelanotic-pink, blood vessels prominent; worst prognosis per Breslow depth because it is vertical from the start.\n- **Lentigo maligna** → **lentigo maligna melanoma**: chronically sun-damaged skin (face, head/neck); slow radial growth over years; can be extensive before invasion.\n- **Acral lentiginous**: palms, soles, subungual. Often mis-dx as trauma, verruca, fungal nail.\n- **Amelanotic**: pink, red, or skin-colored; frequently missed — consider on every growing atypical lesion.\n- **Desmoplastic**: sclerotic plaque on sun-damaged skin; neurotropism; may present as scar-like.",
      },
      {
        section_type: "clinical_features_soc",
        title: "Morphology in skin of color — acral lentiginous focus",
        body_md:
          "This section carries disproportionate clinical importance. Acral lentiginous melanoma (ALM) is under-taught and over-missed.\n\n- **Examine the palms, soles, nails, and mucosa at every full skin exam.** If this is not part of your routine in SoC patients, you will miss melanomas.\n- **Subungual melanoma**: begins as a longitudinal pigmented band (melanonychia). Suspicious features: **width >3 mm, non-uniform pigmentation, proximal widening, rapid change, Hutchinson sign (pigment on proximal nail fold/cuticle), single digit (especially thumb/great toe), older age.** Benign melanonychia can occur in Black patients but stable, uniform, thin bands with longstanding history are reassuring; anything evolving requires biopsy.\n- **Hutchinson sign**: pigment extending beyond the nail matrix onto the cuticle or nail fold — specific for subungual melanoma. Pseudo-Hutchinson (benign pigment visible through transparent cuticle) is real but uncommon; biopsy in doubt.\n- **Plantar lesions**: often mis-dx as trauma, corn, callus, verruca. **Acral dermoscopy: parallel ridge pattern = concerning; parallel furrow pattern = benign** (palmar creases: furrows = lower lines, ridges = raised lines between).\n- **Delayed dx is the disparity driver.** Systemic bias, lack of SoC training in derm curricula, and patient lack of awareness all contribute. The mandate: teach SoC self-exam including acral sites and nails.\n- **Amelanotic ALM** exists and is especially treacherous.",
      },
      {
        section_type: "variants",
        title: "Variants and staging",
        body_md:
          "**Breslow depth** (tumor thickness in mm) is the dominant prognostic variable. Stage grouping (AJCC 8th):\n\n- **Stage 0**: in situ.\n- **Stage I**: ≤1 mm, or ≤2 mm without ulceration; 5-yr survival >90%.\n- **Stage II**: thicker or ulcerated primary, node-negative.\n- **Stage III**: regional nodal involvement.\n- **Stage IV**: distant metastasis.\n\nOther prognostic features: **ulceration** (upstages), **mitotic rate**, lymphovascular invasion, Clark level (secondary), microsatellites.\n\n**Desmoplastic melanoma**: distinct entity; spindle-cell morphology, neurotropism, often S100+ but MelanA/HMB-45 may be negative — diagnostic trap.",
      },
      {
        section_type: "differentials",
        title: "Differential diagnosis",
        body_md:
          "- **Atypical/dysplastic nevus** — dermoscopy + clinical + biopsy if uncertain.\n- **Spitz nevus** — often pink, dome-shaped, children; 'atypical Spitz tumor' is a gray zone requiring expert pathology.\n- **Blue nevus** — deep blue-black, stable, common on dorsum hand/scalp.\n- **Pigmented BCC** — pearly, telangiectatic, often central ulceration.\n- **Pigmented Bowen disease (SCC in situ)** — scaly plaque, may be pigmented in SoC.\n- **Seborrheic keratosis** — 'stuck-on', warty, horn cysts; dermoscopy: milia-like cysts, comedo-like openings.\n- **Subungual hematoma** — acute onset, grows distally with the nail, limited proximal persistence.\n- **Traumatic nail pigmentation** — usually resolves.\n- **Melanonychia of racial origin** — stable longitudinal bands, common in Fitzpatrick V–VI, often multiple digits.",
      },
      {
        section_type: "workup",
        title: "Workup",
        body_md:
          "- **Full-body skin examination** including scalp, oral mucosa, palms, soles, interdigital, nail beds, genital/perianal — every time.\n- **Dermoscopy**: trained use improves diagnostic accuracy. Key patterns: ABCD-dermoscopy, 7-point checklist, chaos-and-clues.\n- **Excisional biopsy** with 1–3 mm narrow margins — **full thickness**. Do **not** shave a pigmented lesion suspicious for melanoma; do not punch the center of a larger lesion (compromises Breslow depth and staging).\n  - Acceptable alternatives when excisional is impractical: **incisional biopsy through the most atypical area**, or saucerization for thin superficial spreading lesions.\n  - Nail unit: biopsy the matrix (longitudinal excision) for subungual pigmented bands with concerning features.\n- **Pathology report must include**: Breslow, ulceration, mitotic rate per mm², margins, lymphovascular invasion, microsatellites, regression, perineural invasion (desmoplastic).\n- **Molecular**: BRAF for stage III/IV to guide targeted therapy; consider NRAS, KIT (acral/mucosal) for trial eligibility.\n- **Staging**: clinical exam of lymph nodes; SLNB if Breslow >0.8 mm or 0.8 mm + ulceration/mitoses; imaging (CT chest/abd/pelvis ± brain MRI) for stage III/IV or symptomatic.\n- **Baseline labs**: LDH (prognostic in stage IV).",
      },
      {
        section_type: "histopathology",
        title: "Histopathology",
        body_md:
          "**Diagnostic features** (any combination):\n\n- **Atypical melanocytes**: pleomorphism, hyperchromatic nuclei, prominent nucleoli, coarse chromatin.\n- **Pagetoid upward spread**: melanocytes above the basal layer — highly suspicious.\n- **Lack of maturation with descent** (normal nevi: cells become smaller, less atypical deeper).\n- **Asymmetry, poor circumscription**.\n- **Mitotic figures**, especially deep or atypical.\n- **Ulceration**, microsatellites, lymphovascular invasion, perineural invasion (desmoplastic).\n\n**Subtype-specific**:\n\n- Superficial spreading: horizontal radial growth phase with pagetoid spread.\n- Nodular: dermal nodule with minimal horizontal component — vertical growth from the start.\n- Lentigo maligna: lentiginous melanocytic proliferation along sun-damaged basal layer; severe solar elastosis; atypical melanocytes in adnexal epithelium.\n- Acral lentiginous: lentiginous junctional proliferation on acral skin; often large cells with abundant cytoplasm; pagetoid spread common.\n- Desmoplastic: spindle cells in a sclerotic dermis, neurotropism; may be subtle and mis-dx as scar.\n\n**Immunohistochemistry**: **SOX10** (most sensitive, nuclear), **S100** (sensitive not specific), **MelanA/Mart-1** (sensitive, loses in dedifferentiated/desmoplastic), **HMB-45** (shows maturation gradient — decreases with depth in nevi, retained in melanoma), **Ki-67** (proliferation index), **PRAME** (emerging, helps distinguish melanoma from nevus).\n\n**Molecular**: BRAF V600 IHC (VE1) for rapid BRAF status; sequencing for NRAS, KIT, NF1, GNAQ.",
      },
      {
        section_type: "treatment_first_line",
        title: "First-line treatment — localized disease",
        body_md:
          "**Wide local excision** with margins by Breslow depth:\n\n- In situ: **0.5–1.0 cm**.\n- ≤1.0 mm: **1 cm**.\n- 1.01–2.0 mm: **1–2 cm** (usually 2 if feasible).\n- >2.0 mm: **2 cm**.\n\n**Sentinel lymph node biopsy**:\n\n- **Offer** if Breslow >0.8 mm, or 0.8 mm with ulceration or high mitotic rate.\n- SLNB is staging, not therapeutic — completion lymph node dissection is largely replaced by nodal observation after MSLT-II.\n\n**Adjuvant therapy** for stage IIB/IIC or node-positive resected disease:\n\n- **Anti-PD-1** (pembrolizumab, nivolumab) — adjuvant for stage IIB–IV resected.\n- **BRAF/MEK inhibitors** (dabrafenib + trametinib) — adjuvant for BRAF V600-mutated stage III.\n\n**Lentigo maligna** (in situ on face): wide excision with staged margin assessment; consider Mohs with MART-1/MelanA stains, or topical imiquimod for inoperable disease with expert input.",
      },
      {
        section_type: "treatment_second_line",
        title: "Advanced / metastatic disease",
        body_md:
          "Transformed over the past decade. Choice depends on BRAF status, burden, and brain metastases.\n\n- **Immune checkpoint inhibitors** (first-line unless contraindication):\n  - **Pembrolizumab** or **nivolumab** monotherapy.\n  - **Nivolumab + ipilimumab** combination — higher response and durability, more immune-related adverse events.\n  - **Nivolumab + relatlimab** (anti-LAG-3 combo) — alternative.\n- **BRAF/MEK inhibitors** for BRAF V600-mutated: dabrafenib + trametinib, encorafenib + binimetinib, vemurafenib + cobimetinib. Rapid responses, eventual resistance.\n- **KIT inhibitors** (imatinib) for KIT-mutated acral/mucosal melanoma.\n- **Oncolytic viral therapy** (T-VEC) for accessible cutaneous/subcutaneous disease.\n- **Radiation** for palliation, brain metastases (stereotactic), bone.\n- **Clinical trials** — especially for acral/mucosal and checkpoint-resistant disease.",
      },
      {
        section_type: "prognosis",
        title: "Prognosis",
        body_md:
          "**By stage (5-year survival, AJCC 8th, pre-immunotherapy era for advanced):**\n\n- Stage 0: ~99%.\n- Stage IA: ~97%.\n- Stage IB: ~92%.\n- Stage IIA: ~81%.\n- Stage IIB: ~70%.\n- Stage IIC: ~53%.\n- Stage III: 40–80% depending on substage.\n- Stage IV: historically 10–20%; now 30–50% with immunotherapy/targeted therapy.\n\n**Disparity**: Black patients present at higher stage with acral disease; 5-year survival ~71% Black vs. ~94% White — the gap is largely driven by stage at diagnosis, acral subtype biology, and access to immunotherapy.",
      },
      {
        section_type: "pearls",
        title: "Pearls & pitfalls",
        body_md:
          "- **Examine palms, soles, nails, and mucosa every time, especially in SoC patients.** If you don't look, you won't find it.\n- **Hutchinson sign warrants biopsy.** Pseudo-Hutchinson is a diagnosis of exclusion.\n- **Never shave a suspicious pigmented lesion.** It compromises staging. Use excisional or incisional biopsy.\n- **Biopsy the most atypical area** if you cannot excise entirely (nail matrix for nail; darkest/thickest/asymmetric portion for large lesions).\n- **Amelanotic nodular melanoma** is a commonly missed subtype — pink, rapid growth, blood vessels prominent.\n- **Desmoplastic melanoma** can present as a scar-like sclerotic plaque on sun-damaged skin — think of it in otherwise unremarkable indurated lesions. S100/SOX10, not MelanA/HMB-45.\n- **Ugly duckling** outperforms individual ABCDE.\n- **Subungual melanoma vs. hematoma**: hematoma grows out distally with the nail over weeks; melanoma persists/widens.\n- **Dermoscopy changes the game** on acral skin — parallel ridge = concerning, parallel furrow = reassuring.",
      },
      {
        section_type: "patient_counseling",
        title: "Patient counseling",
        body_md:
          "You have (or may have) a melanoma. Early-stage disease has an excellent prognosis with complete excision. You will need close follow-up for at least 5 years — typically every 3–6 months early, then annually. Examine your own skin monthly and know how to look at your palms, soles, and nails. Protect your skin from UV (sunscreen, shade, clothing) — this matters even if your melanoma was not UV-driven (still reduces risk of a second primary). First-degree relatives have ~2× the risk and should see a dermatologist. In Black/Hispanic/Asian patients: acral and nail sites are the most important — teach your family to check these too.",
      },
    ],
  },

  // =========================================================================
  // PSORIASIS — common inflammatory, SoC morphology heavily emphasized
  // =========================================================================
  "psoriasis": {
    name: "Psoriasis",
    synonyms: ["plaque psoriasis", "psoriasis vulgaris"],
    icd10_codes: ["L40.0", "L40.9"],
    in_mvp_75: true,
    one_liner:
      "Chronic immune-mediated inflammatory skin disease with distinct morphology in skin of color (violaceous rather than salmon-pink); treatable to clear with modern biologics.",
    summary:
      "Psoriasis is an IL-23/Th17-driven inflammatory disease affecting ~2–3% of the population, with systemic comorbidities including psoriatic arthritis, cardiovascular disease, metabolic syndrome, IBD, and depression. Classic plaque psoriasis presents as well-demarcated erythematous plaques with silvery scale on extensor surfaces, scalp, and sacrum, but in darker skin the erythema often reads as violaceous, grey-brown, or hyperpigmented, and post-inflammatory dyspigmentation is prominent and durable. Biologic therapy has made complete clearance an attainable goal for most patients; undertreatment remains the major clinical failure.",
    reviewer: DEMO_REVIEWER,
    last_reviewed: DEMO_DATE,
    red_flags: [
      "Erythroderma (>90% BSA erythema) — admit, fluid/electrolyte management; high-output failure risk.",
      "Generalized pustular psoriasis (von Zumbusch) — fever, sheets of pustules; admit, risk of sepsis and cardiovascular collapse.",
      "Rapidly progressive skin disease with joint pain — evaluate urgently for psoriatic arthritis; early treatment reduces joint damage.",
    ],
    sections: [
      {
        section_type: "epidemiology",
        title: "Epidemiology",
        body_md:
          "Global prevalence ~2–3%; 7.5 million US adults. Bimodal onset: early (20s–30s) and late (50s–60s). **Apparent prevalence is lower in East Asian and African populations** in epidemiologic studies — but under-recognition in darker skin (violaceous rather than red erythema) likely contributes to under-reporting. ~20–30% of psoriasis patients develop **psoriatic arthritis (PsA)**; skin typically precedes joints by ~10 years.\n\nAssociated comorbidities (elevated risk): cardiovascular disease, type 2 diabetes, metabolic syndrome, NAFLD, IBD (especially Crohn), uveitis, depression/anxiety.",
      },
      {
        section_type: "pathophysiology",
        title: "Pathophysiology",
        body_md:
          "**Th17/IL-23 axis** is central. Activated dendritic cells produce IL-23 → Th17 polarization → IL-17A, IL-17F, IL-22 → keratinocyte hyperproliferation (epidermal turnover 4–7 days vs. normal 28) and inflammation. TNF-α amplifies.\n\n**Genetics**: strong heritability; **HLA-C\\*06:02** most associated. Over 60 psoriasis susceptibility loci (PSORS1–PSORS9 and more).\n\n**Triggers**:\n\n- **Infection** — β-hemolytic strep → guttate psoriasis (post-pharyngitis, especially children).\n- **Medications** — beta-blockers, lithium, antimalarials, IFN-α, rapid corticosteroid taper, paradoxical with TNF-α inhibitors.\n- **Trauma** — Koebner phenomenon.\n- **Stress, smoking, obesity, alcohol** — all worsen.",
      },
      {
        section_type: "clinical_features",
        title: "Clinical features",
        body_md:
          "**Classic plaque psoriasis**: well-demarcated, **salmon-pink to red** erythematous plaques with **loosely adherent silvery-white scale**. Bilateral, symmetric. Favored sites: **elbows, knees, extensor surfaces, scalp, lumbosacral area, umbilicus, intergluteal cleft, nails**. Variably pruritic (~60–70%); not always.\n\n**Auspitz sign**: removing scale reveals pinpoint bleeding from dilated papillary vessels.\n\n**Koebner phenomenon**: new plaques at sites of skin injury (tattoo, scar, sunburn).",
      },
      {
        section_type: "clinical_features_soc",
        title: "Morphology in skin of color",
        body_md:
          "Morphology differs substantially and is **routinely under-recognized**:\n\n- **Color**: plaques appear **violaceous, grey-brown, hyperpigmented, or dusky** — not salmon-pink. 'Erythema' in Fitzpatrick V–VI is not red; describe what you actually see.\n- **Scale**: often thicker, more silver-grey or even dull grey. Dry scale over dark background can look less inflammatory than it is.\n- **Post-inflammatory hyper- and hypopigmentation**: prominent, long-lasting (months to years), and frequently the patient's dominant concern. **This is part of the disease, not a cosmetic side issue** — counsel on it at every visit.\n- **Scalp psoriasis** in textured hair: often misdiagnosed as seborrheic dermatitis or 'dandruff.' Scale is typically thicker, more demarcated, and can extend onto the forehead (frontal hairline band). Look between braids/locs carefully.\n- **Palmoplantar psoriasis** is common in SoC and is both disabling and frequently confused with eczema or tinea.\n- **Nail psoriasis** (pitting, oil drops, onycholysis, subungual hyperkeratosis) occurs across skin tones but is under-recognized because nails are not always examined.\n- Misdiagnosis as **eczema**, **tinea**, or **seborrheic dermatitis** is common; biopsy if uncertain — histology is tone-independent.",
      },
      {
        section_type: "variants",
        title: "Variants",
        body_md:
          "- **Plaque** — 80–90% of cases; as described.\n- **Guttate** — 1–10 mm 'droplet' papules/small plaques on trunk/extremities; frequently post-streptococcal; younger patients; may resolve or progress to plaque.\n- **Inverse (intertriginous)** — intertriginous regions (axillae, inframammary, inguinal, intergluteal); lack scale (friction/moisture); smooth, well-demarcated erythema.\n- **Pustular** — generalized (von Zumbusch — emergency, fever, sheets of sterile pustules), localized palmoplantar pustulosis, acrodermatitis continua of Hallopeau (distal digit).\n- **Erythrodermic** — >90% BSA erythema; fluid/electrolyte/thermoregulation emergency.\n- **Nail** — pitting (most common), onycholysis, subungual hyperkeratosis, oil drop sign, splinter hemorrhages.\n- **Palmoplantar** — hyperkeratotic, painful, disabling.\n- **Scalp** — plaques with adherent scale, may extend onto forehead/nape.\n- **Psoriatic arthritis (PsA)** — see below.",
      },
      {
        section_type: "pediatric",
        title: "Pediatric considerations",
        body_md:
          "Onset frequently in late childhood/adolescence. **Guttate** common after streptococcal pharyngitis. Differentiate from **atopic dermatitis** (more pruritic, flexural, less demarcated) and **tinea** (KOH). Scalp involvement may precede plaques. Topical therapy is first-line; use lower-potency steroids on face/intertriginous; vitamin D analogs well-tolerated. Systemic options expanded — MTX, cyclosporine, and **several biologics approved in pediatrics** (etanercept, adalimumab, ustekinumab, ixekizumab, secukinumab depending on age). Screen for **PsA in juvenile-onset psoriasis**.",
      },
      {
        section_type: "differentials",
        title: "Differential diagnosis",
        body_md:
          "- **Atopic dermatitis** — ill-defined, more pruritic, flexural, weepier; often personal/family atopy.\n- **Seborrheic dermatitis** — greasy yellowish scale, nasolabial/scalp/chest distribution.\n- **Tinea corporis/capitis** — annular with central clearing; KOH positive.\n- **Nummular eczema** — round, often oozing, less scale.\n- **Lichen planus** — violaceous polygonal papules, Wickham striae, mucosal involvement.\n- **Pityriasis rubra pilaris** — salmon plaques with **islands of sparing**, palmoplantar keratoderma; rare.\n- **Mycosis fungoides (CTCL)** — adult-onset 'eczema' or 'psoriasis' unresponsive to therapy; biopsy.\n- **Cutaneous lupus erythematosus (DLE, SCLE)** — photodistributed, atrophy (DLE), ANA.\n- **Secondary syphilis** — palmoplantar copper-colored plaques, palmar and generalized; RPR.",
      },
      {
        section_type: "workup",
        title: "Workup",
        body_md:
          "**Clinical diagnosis** in most cases. Biopsy if atypical.\n\n**Screen every patient for**:\n\n- **PsA** — joint pain, morning stiffness, dactylitis, enthesitis. Tools: PEST, GEPARD questionnaires. Early rheumatology referral for suspicious findings.\n- **Cardiovascular/metabolic risk** — BP, lipids, HbA1c, BMI.\n- **Depression** — PHQ-9 if clinical concern.\n- **IBD** — ask about GI symptoms; affects biologic choice.\n\n**Pre-biologic workup**:\n\n- **Tuberculosis** — IGRA (QuantiFERON or T-SPOT) at baseline and annually.\n- **Hepatitis B and C** — HBsAg, HBcAb, HCV Ab.\n- **HIV** — where clinically appropriate.\n- **CBC, LFTs** — baseline.\n- **Immunization status** — pneumococcal, influenza, shingles (avoid live vaccines with systemic immunosuppressives; RZV/Shingrix is preferred and recombinant).",
      },
      {
        section_type: "histopathology",
        title: "Histopathology",
        body_md:
          "Classic findings:\n\n- **Regular acanthosis** with elongated, club-shaped **rete ridges**.\n- **Parakeratosis** (retained nuclei in stratum corneum).\n- **Absent or diminished granular layer**.\n- **Munro microabscesses** — neutrophils in stratum corneum.\n- **Spongiform pustules of Kogoj** — neutrophils in the upper spinous layer.\n- **Thinned suprapapillary plates**.\n- **Dilated, tortuous capillaries in dermal papillae** (basis of the Auspitz sign).\n- Perivascular lymphocytic infiltrate in the papillary dermis.\n\n**Guttate** — similar but more parakeratotic, less acanthotic; patchy.\n\n**Pustular** — large subcorneal pustules (macropustules of Kogoj).\n\nDifferentiators on histology: spongiform pustules and Munro microabscesses are highly suggestive of psoriasis; eosinophils favor an eczematous process; eczema shows spongiosis (intercellular edema) rather than regular acanthosis.",
      },
      {
        section_type: "treatment_first_line",
        title: "First-line treatment — topical / localized",
        body_md:
          "**Localized plaque psoriasis**:\n\n- **Topical corticosteroids** — potency matched to site and severity. Class I (clobetasol 0.05%) for body plaques, short courses; class VI–VII for face/intertriginous. Pulsed dosing to minimize tachyphylaxis and atrophy.\n- **Vitamin D analogs** (calcipotriene, calcitriol) — steroid-sparing, slower onset; combination products (Taclonex, Enstilar foam) are more effective than either alone.\n- **Tazarotene** — topical retinoid; adjunct, irritation limits.\n- **Topical calcineurin inhibitors** (tacrolimus, pimecrolimus) — off-label, useful for face/intertriginous where steroids thin skin.\n- **Tapinarof** (AhR modulator) and **roflumilast** (PDE4) — newer non-steroid topicals with clean safety profile.\n\n**Scalp**: clobetasol foam/solution, calcipotriene solution, coal tar shampoo, salicylic acid to lift scale. Textured hair: emulsify with oil/conditioner to reach scalp; overnight oil-based treatments.\n\n**Palmoplantar**: class I steroid under occlusion; tazarotene; phototherapy; systemic escalation often required.",
      },
      {
        section_type: "treatment_second_line",
        title: "Moderate-to-severe disease — phototherapy, systemic, biologic",
        body_md:
          "**Moderate-severe** = BSA >10%, involvement of critical sites (face, palms, soles, genital), or significant QoL impact.\n\n**Phototherapy**:\n\n- **Narrowband UVB (nb-UVB)** — first-line, durable, steroid-sparing, safe long-term; 2–3x/week.\n- **Targeted excimer laser** — small recalcitrant areas.\n- **PUVA** — largely superseded; skin cancer risk.\n\n**Traditional systemics**:\n\n- **Methotrexate** 7.5–25 mg weekly + folate; monitor CBC, LFTs. Effective, widely available.\n- **Cyclosporine** 2.5–5 mg/kg/day — short-term bridge; BP, renal monitoring; limit duration.\n- **Apremilast** (PDE4 inhibitor) — oral, modest efficacy, clean safety, GI side effects common, no labs.\n- **Acitretin** — retinoid, teratogenic (3-yr pregnancy avoidance), good for pustular/erythrodermic.\n- **Deucravacitinib** (TYK2 inhibitor, oral) — newer; mild immunosuppression.\n\n**Biologics** — now standard of care for moderate-severe:\n\n- **IL-17 inhibitors**: **secukinumab**, **ixekizumab**, **brodalumab** (anti-IL-17R). Fast onset, high clearance rates. Avoid in inflammatory bowel disease (can worsen). Candida surveillance.\n- **IL-23 inhibitors**: **guselkumab**, **risankizumab**, **tildrakizumab**. Long dosing intervals (every 8–12 weeks maintenance), excellent safety profile, current first-line for many. Work well in IBD overlap.\n- **IL-12/23 inhibitor**: **ustekinumab** — older, well-tolerated, pediatric approved.\n- **TNF-α inhibitors**: **adalimumab**, **etanercept**, **infliximab**, **certolizumab**. Historical first-line; still important for PsA/IBD overlap. Watch TB reactivation, heart failure, demyelinating disease.\n\nChoice is guided by comorbidities (PsA → TNF or IL-17 or IL-23; IBD → IL-23 or TNF, avoid IL-17; pregnancy → certolizumab preferred for placental transfer profile), access, and patient preference.",
      },
      {
        section_type: "prognosis",
        title: "Prognosis",
        body_md:
          "Chronic and relapsing. Modern biologic therapy achieves **PASI 90 (90% clearance) in 60–80% of treated patients** — complete or near-complete skin clearance is a realistic goal for most. Untreated moderate-severe disease is associated with increased cardiovascular mortality, depression, and disability. **Early systemic treatment may reduce progression to PsA** (observational evidence).",
      },
      {
        section_type: "pearls",
        title: "Pearls & pitfalls",
        body_md:
          "- **Violaceous or grey-brown plaques in darker skin is psoriasis**, not eczema, not tinea. Describe what you see.\n- **PIH is the disease, not a cosmetic issue.** Counsel patients that PIH can outlast active disease by months; treatments include gentle care, photoprotection, and time.\n- **Screen for PsA every visit.** Dactylitis, enthesitis, and AM stiffness often precede radiographic changes.\n- **Undertreatment is the commonest failure.** A patient with 15% BSA on topicals is inadequately treated; escalate to phototherapy, systemic, or biologic.\n- **Biologics are remarkably safe.** Don't avoid them out of caution when the disease burden justifies.\n- **Beta-blockers, lithium, antimalarials, rapid steroid taper, and IFN can all flare psoriasis** — check med list before labeling 'treatment-resistant.'\n- **Auspitz sign and Koebner** are classic but not pathognomonic.\n- **Scalp psoriasis at the frontal hairline** in textured hair is often missed; look deliberately.\n- **Genital and inverse psoriasis** cause disproportionate QoL impact — ask about them.",
      },
      {
        section_type: "patient_counseling",
        title: "Patient counseling",
        body_md:
          "Psoriasis is a chronic autoimmune condition, not an infection and not contagious. It is strongly linked to inflammation throughout the body — heart, joints, liver, mood — so treatment matters beyond the skin. Modern treatment (including biologic injections) can clear most people's skin completely. Trigger reduction helps: don't smoke, moderate alcohol, manage weight, treat strep infections early. Watch for joint symptoms (pain, morning stiffness, swelling) and report them — early joint treatment prevents damage. In darker skin, the plaques may look purplish or grey-brown rather than red, and the color changes left behind after plaques clear will fade but may take months to a year. Vaccinate according to your derm/PCP before starting biologics.",
      },
    ],
  },
};
