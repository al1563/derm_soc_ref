// Seed data loader. Reads seeds/*.json at build time (or on first render in dev).
// When we migrate to Postgres + Payload, only this file changes.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ConditionRow, ImageRow, ImageSourceRow, Fitzpatrick } from "./types";
import { editorialContent } from "./content";

const SEED_DIR = join(process.cwd(), "seeds");

function readJson<T>(name: string): T {
  try {
    return JSON.parse(readFileSync(join(SEED_DIR, name), "utf-8")) as T;
  } catch {
    return [] as unknown as T;
  }
}

function devImagesEnabled(): boolean {
  return process.env.NODE_ENV === "development" && process.env.DEV_IMAGES_ENABLED === "true";
}

const isicConditions = readJson<ConditionRow[]>("isic_conditions.json");
const isicImages = readJson<ImageRow[]>("isic_images.json");
const dermnetConditions = readJson<ConditionRow[]>("dermnetold_conditions.json");
const dermnetImages = readJson<ImageRow[]>("dermnetold_images.json");
const isicSources = readJson<ImageSourceRow[]>("isic_image_sources.json");
const dermnetSources = readJson<ImageSourceRow[]>("dermnetold_image_sources.json");

// ---------- Condition API ----------

export function getAllConditions(): ConditionRow[] {
  const map = new Map<string, ConditionRow>();
  // Editorial (hand-written) conditions take precedence
  for (const slug of Object.keys(editorialContent)) {
    const e = editorialContent[slug];
    map.set(slug, {
      slug,
      name: e.name,
      synonyms: e.synonyms ?? [],
      icd10_codes: e.icd10_codes ?? [],
      snomed_codes: [],
      one_liner: e.one_liner,
      summary: e.summary,
      status: "draft",
      in_mvp_75: e.in_mvp_75 ?? true,
    });
  }
  for (const c of isicConditions) if (!map.has(c.slug)) map.set(c.slug, c);
  if (devImagesEnabled()) {
    for (const c of dermnetConditions) if (!map.has(c.slug)) map.set(c.slug, c);
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function getCondition(slug: string): ConditionRow | null {
  return getAllConditions().find((c) => c.slug === slug) ?? null;
}

export function getEditorialSections(slug: string) {
  return editorialContent[slug]?.sections ?? null;
}

// ---------- Image API ----------

export function getImagesForCondition(slug: string, opts?: { limit?: number }): ImageRow[] {
  const all = allVisibleImages().filter((img) => img.condition_slug === slug);
  return opts?.limit ? all.slice(0, opts.limit) : all;
}

export function getFeaturedImagesForCondition(slug: string, limit = 4): ImageRow[] {
  // Dev-mode: prefer dev_only (real JPEGs). Production: hosted only.
  const images = getImagesForCondition(slug);
  const hostedFirst = [...images].sort((a, b) => {
    if (a.display_mode === b.display_mode) return 0;
    if (devImagesEnabled()) {
      return a.display_mode === "dev_only" ? -1 : 1;
    }
    return a.display_mode === "hosted" ? -1 : 1;
  });
  return hostedFirst.slice(0, limit);
}

export function allVisibleImages(): ImageRow[] {
  const out: ImageRow[] = [...isicImages];
  if (devImagesEnabled()) out.push(...dermnetImages);
  return out;
}

export function imageCountsForCondition(slug: string) {
  const imgs = getImagesForCondition(slug);
  const byMode: Record<string, number> = {};
  const byFitzpatrick: Record<string, number> = {};
  const byModality: Record<string, number> = {};
  for (const img of imgs) {
    byMode[img.display_mode] = (byMode[img.display_mode] ?? 0) + 1;
    byFitzpatrick[img.fitzpatrick_type] = (byFitzpatrick[img.fitzpatrick_type] ?? 0) + 1;
    byModality[img.modality] = (byModality[img.modality] ?? 0) + 1;
  }
  return { total: imgs.length, byMode, byFitzpatrick, byModality };
}

// ---------- URL helper: how to render an image in the browser ----------

export function imageSrc(img: ImageRow): string | null {
  if (img.display_mode === "hosted") {
    return img.storage_key ? `/images/${img.storage_key}` : null; // JPEGs not downloaded yet
  }
  if (img.display_mode === "hotlink") return img.external_url ?? null;
  if (img.display_mode === "dev_only") {
    if (!devImagesEnabled() || !img.dev_relative_path) return null;
    return `/api/dev-image/${img.dev_relative_path}`;
  }
  return null; // external_link_only — no embed
}

export function sources(): ImageSourceRow[] {
  return [...isicSources, ...dermnetSources];
}

// ---------- Body-site queries ----------

export function getImagesByBodySite(slug: string): ImageRow[] {
  return allVisibleImages().filter((img) => img.body_site_slug === slug);
}

export function getBodySiteStats(): Record<string, { imageCount: number; conditionCount: number }> {
  const imgs = allVisibleImages();
  const byStats: Record<string, { imageCount: number; conditionSet: Set<string> }> = {};
  for (const img of imgs) {
    const slug = img.body_site_slug;
    if (!slug) continue;
    if (!byStats[slug]) byStats[slug] = { imageCount: 0, conditionSet: new Set() };
    byStats[slug].imageCount++;
    byStats[slug].conditionSet.add(img.condition_slug);
  }
  const out: Record<string, { imageCount: number; conditionCount: number }> = {};
  for (const [slug, stats] of Object.entries(byStats)) {
    out[slug] = { imageCount: stats.imageCount, conditionCount: stats.conditionSet.size };
  }
  return out;
}

export function getConditionsByBodySite(slug: string): { slug: string; name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const img of allVisibleImages()) {
    if (img.body_site_slug !== slug) continue;
    counts.set(img.condition_slug, (counts.get(img.condition_slug) ?? 0) + 1);
  }
  const conds = getAllConditions();
  const results = [...counts.entries()].map(([cslug, count]) => {
    const c = conds.find((x) => x.slug === cslug);
    return { slug: cslug, name: c?.name ?? cslug, count };
  });
  return results.sort((a, b) => b.count - a.count);
}
