// Shared TypeScript types for seed data. Shapes mirror schema/001_schema.sql.

export type Modality =
  | "clinical"
  | "dermoscopy"
  | "histopathology"
  | "dif"
  | "imaging"
  | "diagram"
  | "schematic";

export type Fitzpatrick = "I" | "II" | "III" | "IV" | "V" | "VI" | "unknown";

export type DisplayMode = "hosted" | "hotlink" | "external_link_only" | "dev_only";

export type LicenseType =
  | "CC0"
  | "CC_BY"
  | "CC_BY_SA"
  | "CC_BY_NC"
  | "CC_BY_NC_SA"
  | "CC_BY_NC_ND"
  | "public_domain"
  | "proprietary_licensed"
  | "institutional_consent"
  | "contributor_owned";

export type ImageRow = {
  isic_id?: string;
  storage_key?: string | null;
  original_filename?: string;
  condition_slug: string;
  modality: Modality;
  fitzpatrick_type: Fitzpatrick;
  body_site_slug?: string | null;
  magnification?: string | null;
  stain?: string | null;
  caption_md?: string;
  variant?: string | null;
  patient_age_range?: string;
  source_slug_key: string;
  license_type: LicenseType;
  attribution_text: string;
  source_url?: string | null;
  consent_on_file?: boolean;
  status: "pending" | "approved" | "flagged" | "retired";
  display_mode: DisplayMode;
  external_url?: string | null;
  alt_text?: string;
  dev_relative_path?: string; // dermnetold only
  split?: string; // dermnetold only
};

export type ConditionRow = {
  slug: string;
  name: string;
  synonyms: string[];
  icd10_codes: string[];
  snomed_codes: string[];
  one_liner: string | null;
  summary: string | null;
  status: "draft" | "in_review" | "published" | "archived";
  in_mvp_75?: boolean;
  is_dev_demo?: boolean;
  approx_mvp_slugs?: string[];
  _provenance?: string;
};

export type ImageSourceRow = {
  slug_key: string;
  name: string;
  base_url?: string | null;
  default_license?: LicenseType;
  attribution_template?: string;
  terms_url?: string | null;
  notes_md?: string;
};
