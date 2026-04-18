import { notFound } from "next/navigation";
import Link from "next/link";
import ImageGallery from "@/components/ImageGallery";
import {
  getCondition,
  getImagesForCondition,
  getFeaturedImagesForCondition,
  getEditorialSections,
  imageCountsForCondition,
} from "@/lib/data";
import { editorialContent } from "@/lib/content";

export default function ConditionDetailPage({ params }: { params: { slug: string } }) {
  const condition = getCondition(params.slug);
  if (!condition) notFound();

  const editorial = editorialContent[params.slug] ?? null;
  const sections = getEditorialSections(params.slug);
  const featured = getFeaturedImagesForCondition(params.slug, 6);
  const allImages = getImagesForCondition(params.slug);
  const counts = imageCountsForCondition(params.slug);

  return (
    <article className="space-y-8">
      {/* Header */}
      <header>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-ink-900">{condition.name}</h1>
            {condition.synonyms && condition.synonyms.length > 0 && (
              <p className="text-sm text-ink-500 mt-1">
                Also known as: {condition.synonyms.join(", ")}
              </p>
            )}
            {condition.icd10_codes && condition.icd10_codes.length > 0 && (
              <p className="text-sm text-ink-500 mt-1 font-mono">ICD-10: {condition.icd10_codes.join(", ")}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {condition.is_dev_demo && (
              <span className="text-xs uppercase tracking-wide bg-alert-50 text-alert-700 px-2 py-1 rounded">
                Dev-only
              </span>
            )}
            {condition.in_mvp_75 && (
              <span className="text-xs uppercase tracking-wide bg-ink-900/5 text-ink-700 px-2 py-1 rounded">
                MVP-75
              </span>
            )}
            {editorial && (
              <span className="text-xs uppercase tracking-wide bg-accent-100 text-accent-700 px-2 py-1 rounded">
                Editorial
              </span>
            )}
          </div>
        </div>

        {editorial?.one_liner && (
          <p className="mt-4 text-lg text-ink-700 max-w-prose">{editorial.one_liner}</p>
        )}
        {!editorial?.one_liner && condition.one_liner && (
          <p className="mt-4 text-lg text-ink-700 max-w-prose">{condition.one_liner}</p>
        )}

        {editorial && (
          <p className="mt-3 text-xs text-ink-500">
            Last reviewed: {editorial.last_reviewed} · {editorial.reviewer}
          </p>
        )}
      </header>

      {/* Red flags */}
      {editorial?.red_flags && editorial.red_flags.length > 0 && (
        <section className="border-l-4 border-alert-500 bg-alert-50 p-4 rounded-r">
          <h2 className="text-sm font-semibold text-alert-700 uppercase tracking-wide">Red flags</h2>
          <ul className="mt-2 space-y-1 text-sm text-alert-700 list-disc pl-5">
            {editorial.red_flags.map((f, i) => <li key={i}>{f}</li>)}
          </ul>
        </section>
      )}

      {/* Image strip */}
      <section>
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="text-lg font-semibold text-ink-900">Images</h2>
          <div className="text-xs text-ink-500 flex items-center gap-3">
            <span>{counts.total} total</span>
            {counts.byFitzpatrick && (
              <span>
                Fitzpatrick distribution:{" "}
                {(["I", "II", "III", "IV", "V", "VI", "unknown"] as const)
                  .map((f) => `${f}:${counts.byFitzpatrick[f] ?? 0}`)
                  .join(" · ")}
              </span>
            )}
          </div>
        </div>
        <ImageGallery images={featured} />
        {allImages.length > featured.length && (
          <p className="mt-2 text-sm text-ink-500">
            Showing {featured.length} of {allImages.length}. Full gallery coming soon.
          </p>
        )}
      </section>

      {/* Summary (if editorial) */}
      {editorial?.summary && (
        <section>
          <p className="text-ink-700 max-w-prose leading-relaxed">{editorial.summary}</p>
        </section>
      )}

      {/* Editorial sections */}
      {sections && sections.length > 0 && (
        <section className="space-y-4 max-w-prose prose-derm">
          {sections.map((s) => (
            <details key={s.section_type} open className="border border-ink-300/30 rounded-md">
              <summary className="cursor-pointer px-4 py-2 bg-white font-semibold text-ink-900 select-none">
                {s.title}
              </summary>
              <div
                className="px-4 py-3 text-ink-700"
                dangerouslySetInnerHTML={{ __html: renderInlineMarkdown(s.body_md) }}
              />
            </details>
          ))}
        </section>
      )}

      {!editorial && (
        <section className="border border-dashed border-ink-300/50 rounded-md p-6 text-center text-sm text-ink-500">
          <p>No editorial content yet for this condition.</p>
          <p className="mt-1">
            Images shown above come from ingested seed data ({condition._provenance ?? "mixed"}).
          </p>
        </section>
      )}

      <nav className="pt-6 border-t border-ink-300/30">
        <Link href="/conditions" className="text-sm text-accent-600 hover:underline">
          ← All conditions
        </Link>
      </nav>
    </article>
  );
}

// Tiny markdown renderer for the inline editorial bodies. Supports: **bold**, newlines, bullet lists.
// We'll swap this for react-markdown once real content volume justifies the dep.
function renderInlineMarkdown(md: string): string {
  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const withBold = (s: string) => s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

  const lines = md.split(/\n/);
  const out: string[] = [];
  let inList = false;
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (line.startsWith("- ")) {
      if (!inList) {
        out.push("<ul>");
        inList = true;
      }
      out.push(`<li>${withBold(esc(line.slice(2)))}</li>`);
    } else if (line === "") {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      out.push("");
    } else {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      out.push(`<p>${withBold(esc(line))}</p>`);
    }
  }
  if (inList) out.push("</ul>");
  return out.join("\n");
}

export function generateStaticParams() {
  // Build known slugs — optional in dev, useful for prod static export
  return [];
}
