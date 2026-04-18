-- Dermatology reference database schema
-- Postgres 15+. See PLAN.md §3 for design rationale.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";   -- for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS "pg_trgm";    -- for fuzzy text search

-- =============================================================================
-- ENUMS
-- =============================================================================

CREATE TYPE condition_status AS ENUM ('draft', 'in_review', 'published', 'archived');

CREATE TYPE section_type AS ENUM (
  'epidemiology', 'pathophysiology', 'clinical_features',
  'clinical_features_soc', 'variants', 'pediatric',
  'histopathology', 'dif_immunofluorescence',
  'differentials', 'workup', 'treatment_first_line',
  'treatment_second_line', 'treatment_refractory',
  'monitoring', 'prognosis', 'pearls', 'red_flags',
  'patient_counseling'
);

CREATE TYPE morphology_category AS ENUM (
  'primary_lesion', 'secondary_lesion', 'configuration',
  'distribution', 'color_descriptor', 'texture'
);

CREATE TYPE typicality AS ENUM ('classic', 'common', 'occasional', 'rare');

CREATE TYPE reaction_pattern_category AS ENUM (
  'inflammatory', 'neoplastic_melanocytic',
  'neoplastic_keratinocytic', 'adnexal', 'soft_tissue',
  'deposition', 'infectious_histologic', 'vascular'
);

CREATE TYPE relation_type AS ENUM (
  'differential', 'variant', 'associated_systemic',
  'mimicker', 'complication', 'landmark_association'
);

CREATE TYPE image_modality AS ENUM (
  'clinical', 'dermoscopy', 'histopathology', 'dif',
  'imaging', 'diagram', 'schematic'
);

CREATE TYPE fitzpatrick_type AS ENUM ('I', 'II', 'III', 'IV', 'V', 'VI', 'unknown');

CREATE TYPE magnification_level AS ENUM ('2x', '4x', '10x', '20x', '40x', '100x');

CREATE TYPE histo_stain AS ENUM (
  'HE', 'PAS', 'GMS', 'Fite', 'Giemsa', 'Alcian',
  'MelanA', 'S100', 'HMB45', 'CK20', 'p63', 'Ki67', 'other'
);

CREATE TYPE age_range AS ENUM ('infant', 'child', 'adolescent', 'adult', 'elderly', 'unknown');

CREATE TYPE license_type AS ENUM (
  'CC0', 'CC_BY', 'CC_BY_SA', 'CC_BY_NC',
  'CC_BY_NC_SA', 'CC_BY_NC_ND', 'public_domain',
  'proprietary_licensed', 'institutional_consent',
  'contributor_owned'
);

CREATE TYPE display_mode AS ENUM (
  'hosted', 'hotlink', 'external_link_only', 'dev_only'
);

CREATE TYPE image_status AS ENUM ('pending', 'approved', 'flagged', 'retired');

CREATE TYPE contributor_role AS ENUM (
  'author', 'reviewer', 'image_contributor', 'editor', 'advisor'
);

CREATE TYPE evidence_level AS ENUM (
  'A', 'B', 'C', 'expert_opinion', 'case_report', 'case_series'
);

CREATE TYPE guideline_source AS ENUM (
  'AAD', 'EADV', 'BAD', 'WHO', 'NICE', 'other'
);

-- =============================================================================
-- CONTRIBUTORS (must exist first — referenced by reviewer fks)
-- =============================================================================

CREATE TABLE contributors (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name                text NOT NULL,
  credentials         text,
  roles               contributor_role[] NOT NULL DEFAULT '{}',
  bio_md              text,
  institution         text,
  orcid               text,
  coi_statement_md    text,
  headshot_image_id   uuid,  -- fk added after images table exists
  active              boolean NOT NULL DEFAULT true,
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_contributors_active ON contributors(active);

-- =============================================================================
-- CONTROLLED VOCABULARIES (seeded; not user-created)
-- =============================================================================

CREATE TABLE morphology_tags (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category    morphology_category NOT NULL,
  slug        text UNIQUE NOT NULL,
  label       text NOT NULL,
  parent_id   uuid REFERENCES morphology_tags(id) ON DELETE SET NULL,
  soc_note    text,         -- how this descriptor differs in skin of color
  description text,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_morphology_category ON morphology_tags(category);
CREATE INDEX idx_morphology_parent ON morphology_tags(parent_id);

CREATE TABLE body_sites (
  id                     uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug                   text UNIQUE NOT NULL,
  label                  text NOT NULL,
  parent_id              uuid REFERENCES body_sites(id) ON DELETE SET NULL,
  laterality_applicable  boolean NOT NULL DEFAULT false,
  created_at             timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_body_sites_parent ON body_sites(parent_id);

CREATE TABLE reaction_patterns (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug              text UNIQUE NOT NULL,
  name              text NOT NULL,
  category          reaction_pattern_category NOT NULL,
  description       text,
  key_features_md   text,
  created_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_reaction_patterns_category ON reaction_patterns(category);

-- =============================================================================
-- CONDITIONS
-- =============================================================================

CREATE TABLE conditions (
  id                     uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug                   text UNIQUE NOT NULL,
  name                   text NOT NULL,
  synonyms               text[] NOT NULL DEFAULT '{}',
  icd10_codes            text[] NOT NULL DEFAULT '{}',
  snomed_codes           text[] NOT NULL DEFAULT '{}',
  one_liner              text,          -- <200 chars, clinic-fast snapshot
  summary                text,          -- 150-300 word overview
  status                 condition_status NOT NULL DEFAULT 'draft',
  published_version_id   uuid,          -- fk added below (circular ref)
  last_reviewed_at       timestamptz,
  next_review_due        timestamptz,
  created_at             timestamptz NOT NULL DEFAULT now(),
  updated_at             timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT one_liner_length CHECK (one_liner IS NULL OR char_length(one_liner) <= 200)
);

CREATE INDEX idx_conditions_status ON conditions(status);
CREATE INDEX idx_conditions_slug ON conditions(slug);
CREATE INDEX idx_conditions_name_trgm ON conditions USING gin (name gin_trgm_ops);
CREATE INDEX idx_conditions_synonyms ON conditions USING gin (synonyms);
CREATE INDEX idx_conditions_review_due ON conditions(next_review_due) WHERE status = 'published';

CREATE TABLE condition_versions (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  condition_id    uuid NOT NULL REFERENCES conditions(id) ON DELETE CASCADE,
  version_number  int NOT NULL,
  authored_by     uuid REFERENCES contributors(id) ON DELETE SET NULL,
  reviewed_by     uuid REFERENCES contributors(id) ON DELETE SET NULL,
  review_notes    text,
  snapshot        jsonb NOT NULL,   -- full content at publish time
  published_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE(condition_id, version_number)
);

ALTER TABLE conditions
  ADD CONSTRAINT fk_conditions_published_version
  FOREIGN KEY (published_version_id) REFERENCES condition_versions(id)
  ON DELETE SET NULL;

CREATE INDEX idx_condition_versions_condition ON condition_versions(condition_id);

CREATE TABLE condition_sections (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  condition_id   uuid NOT NULL REFERENCES conditions(id) ON DELETE CASCADE,
  section_type   section_type NOT NULL,
  content_md     text NOT NULL,
  display_order  int NOT NULL DEFAULT 0,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE(condition_id, section_type)
);

CREATE INDEX idx_condition_sections_condition ON condition_sections(condition_id);

-- =============================================================================
-- JOIN TABLES (conditions ↔ vocabularies)
-- =============================================================================

CREATE TABLE condition_morphologies (
  condition_id   uuid NOT NULL REFERENCES conditions(id) ON DELETE CASCADE,
  morphology_id  uuid NOT NULL REFERENCES morphology_tags(id) ON DELETE CASCADE,
  is_primary     boolean NOT NULL DEFAULT false,
  typicality     typicality NOT NULL DEFAULT 'common',
  PRIMARY KEY (condition_id, morphology_id)
);

CREATE TABLE condition_body_sites (
  condition_id   uuid NOT NULL REFERENCES conditions(id) ON DELETE CASCADE,
  body_site_id   uuid NOT NULL REFERENCES body_sites(id) ON DELETE CASCADE,
  typicality     typicality NOT NULL DEFAULT 'common',
  PRIMARY KEY (condition_id, body_site_id)
);

CREATE TABLE condition_reaction_patterns (
  condition_id         uuid NOT NULL REFERENCES conditions(id) ON DELETE CASCADE,
  reaction_pattern_id  uuid NOT NULL REFERENCES reaction_patterns(id) ON DELETE CASCADE,
  is_primary           boolean NOT NULL DEFAULT false,
  PRIMARY KEY (condition_id, reaction_pattern_id)
);

CREATE TABLE condition_relations (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_condition_id   uuid NOT NULL REFERENCES conditions(id) ON DELETE CASCADE,
  to_condition_id     uuid NOT NULL REFERENCES conditions(id) ON DELETE CASCADE,
  relation_type       relation_type NOT NULL,
  notes_md            text,
  created_at          timestamptz NOT NULL DEFAULT now(),
  UNIQUE(from_condition_id, to_condition_id, relation_type),
  CHECK (from_condition_id <> to_condition_id)
);

CREATE INDEX idx_condition_relations_from ON condition_relations(from_condition_id);
CREATE INDEX idx_condition_relations_to ON condition_relations(to_condition_id);

-- =============================================================================
-- IMAGES
-- =============================================================================

CREATE TABLE image_sources (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name                  text UNIQUE NOT NULL,
  base_url              text,
  default_license       license_type,
  attribution_template  text,   -- "{title} by {author}, {source}, {license}"
  terms_url             text,
  notes_md              text,
  created_at            timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE images (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  storage_key          text,          -- R2 object key (null for hotlink/external-only)
  original_filename    text,
  condition_id         uuid REFERENCES conditions(id) ON DELETE SET NULL,
  modality             image_modality NOT NULL,
  fitzpatrick_type     fitzpatrick_type NOT NULL DEFAULT 'unknown',
  body_site_id         uuid REFERENCES body_sites(id) ON DELETE SET NULL,
  magnification        magnification_level,   -- histopath only
  stain                histo_stain,           -- histopath only
  caption_md           text,
  variant              text,
  patient_age_range    age_range NOT NULL DEFAULT 'unknown',
  morphology_visible   uuid[] NOT NULL DEFAULT '{}',  -- fk to morphology_tags
  source_id            uuid REFERENCES image_sources(id) ON DELETE SET NULL,
  license_type         license_type NOT NULL,
  attribution_text     text NOT NULL,
  source_url           text,
  consent_on_file      boolean NOT NULL DEFAULT false,
  consent_document_key text,
  contributor_id       uuid REFERENCES contributors(id) ON DELETE SET NULL,
  reviewer_id          uuid REFERENCES contributors(id) ON DELETE SET NULL,
  status               image_status NOT NULL DEFAULT 'pending',
  display_mode         display_mode NOT NULL DEFAULT 'hosted',
  external_url         text,
  health_checked_at    timestamptz,
  exif_stripped        boolean NOT NULL DEFAULT false,
  width                int,
  height               int,
  alt_text             text,
  reviewed_at          timestamptz,
  created_at           timestamptz NOT NULL DEFAULT now(),
  updated_at           timestamptz NOT NULL DEFAULT now(),

  -- Tier invariants: each display_mode requires the right URL/key
  CONSTRAINT hosted_requires_storage_key
    CHECK (display_mode <> 'hosted' OR storage_key IS NOT NULL),
  CONSTRAINT hotlink_requires_external_url
    CHECK (display_mode <> 'hotlink' OR external_url IS NOT NULL),
  CONSTRAINT external_link_requires_url
    CHECK (display_mode <> 'external_link_only' OR external_url IS NOT NULL)
);

CREATE INDEX idx_images_condition ON images(condition_id);
CREATE INDEX idx_images_fitzpatrick ON images(fitzpatrick_type);
CREATE INDEX idx_images_modality ON images(modality);
CREATE INDEX idx_images_status ON images(status);
CREATE INDEX idx_images_display_mode ON images(display_mode);
CREATE INDEX idx_images_source ON images(source_id);

-- Add contributor -> image fk now that images exists
ALTER TABLE contributors
  ADD CONSTRAINT fk_contributors_headshot
  FOREIGN KEY (headshot_image_id) REFERENCES images(id) ON DELETE SET NULL;

-- =============================================================================
-- REFERENCES (citations)
-- =============================================================================

CREATE TABLE condition_references (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  condition_id      uuid NOT NULL REFERENCES conditions(id) ON DELETE CASCADE,
  section_type      section_type,
  citation_md       text NOT NULL,
  doi               text,
  pmid              text,
  url               text,
  evidence_level    evidence_level,
  guideline_source  guideline_source,
  year              int,
  created_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_refs_condition ON condition_references(condition_id);
CREATE INDEX idx_refs_doi ON condition_references(doi) WHERE doi IS NOT NULL;
CREATE INDEX idx_refs_pmid ON condition_references(pmid) WHERE pmid IS NOT NULL;

-- =============================================================================
-- updated_at triggers
-- =============================================================================

CREATE OR REPLACE FUNCTION touch_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_contributors_updated_at BEFORE UPDATE ON contributors
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
CREATE TRIGGER trg_conditions_updated_at BEFORE UPDATE ON conditions
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
CREATE TRIGGER trg_condition_sections_updated_at BEFORE UPDATE ON condition_sections
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
CREATE TRIGGER trg_images_updated_at BEFORE UPDATE ON images
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
