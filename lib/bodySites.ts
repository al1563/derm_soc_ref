// Canonical body-site taxonomy. Aligned with ISIC `anatom_site_general` plus
// a 'nails' extension. Slugs match values used in seed JSON.

export type BodySiteSlug =
  | "head-neck"
  | "anterior-torso"
  | "posterior-torso"
  | "upper-extremity"
  | "lower-extremity"
  | "palms-soles"
  | "oral-genital"
  | "nails";

export type BodySite = {
  slug: BodySiteSlug;
  label: string;
  shortLabel: string;
  description: string;
};

export const BODY_SITES: BodySite[] = [
  { slug: "head-neck", label: "Head and neck", shortLabel: "Head & neck", description: "Scalp, face, ears, neck — high-yield for seborrheic dermatitis, actinic keratosis, melanoma of sun-exposed areas, CCCA." },
  { slug: "anterior-torso", label: "Anterior torso", shortLabel: "Front torso", description: "Chest, abdomen — common for melanocytic nevi, tinea versicolor, psoriasis, acneiform eruptions." },
  { slug: "posterior-torso", label: "Posterior torso", shortLabel: "Back", description: "Upper and lower back — highest density of melanocytic nevi; common for acne, psoriasis, dermatitis herpetiformis." },
  { slug: "upper-extremity", label: "Upper extremity", shortLabel: "Arms", description: "Shoulder, arm, forearm — photodistributed AKs, granuloma annulare, dermatomyositis (Gottron papules)." },
  { slug: "lower-extremity", label: "Lower extremity", shortLabel: "Legs", description: "Thighs, shins, ankles — stasis dermatitis, leukocytoclastic vasculitis, calciphylaxis, necrobiosis lipoidica." },
  { slug: "palms-soles", label: "Palms and soles", shortLabel: "Palms/soles", description: "Acral sites — acral lentiginous melanoma (disproportionate importance in SoC), palmoplantar psoriasis, secondary syphilis, dyshidrotic eczema." },
  { slug: "oral-genital", label: "Oral, genital, perianal", shortLabel: "Oral/genital", description: "Mucosal and genitocrural surfaces — lichen sclerosus, HSV, syphilis, pemphigus vulgaris (oral-first)." },
  { slug: "nails", label: "Nails", shortLabel: "Nails", description: "Onychomycosis, psoriatic nail disease, subungual melanoma, paronychia." },
];

export const BODY_SITE_MAP: Record<string, BodySite> = Object.fromEntries(
  BODY_SITES.map((b) => [b.slug, b])
);
