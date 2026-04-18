import Link from "next/link";
import { getAllConditions, allVisibleImages, imageCountsForCondition } from "@/lib/data";
import { editorialContent } from "@/lib/content";
import SearchBar from "@/components/SearchBar";
import ConditionCard from "@/components/ConditionCard";

export default function HomePage() {
  const conditions = getAllConditions();
  const images = allVisibleImages();
  const editorialSlugs = Object.keys(editorialContent);
  const mvpCount = conditions.filter((c) => c.in_mvp_75).length;

  const featured = editorialSlugs.map((slug) => conditions.find((c) => c.slug === slug)!).filter(Boolean);

  return (
    <div className="space-y-10">
      <section>
        <h1 className="text-3xl font-semibold tracking-tight text-ink-900">
          Dermatology reference with skin-of-color representation baked in
        </h1>
        <p className="mt-2 text-ink-500 max-w-prose">
          Resident-focused. Point-of-care speed. Clinical and pathology integrated. Under active
          development — you are looking at a scaffold.
        </p>
        <div className="mt-6 max-w-2xl">
          <SearchBar conditions={conditions} />
        </div>
        <div className="mt-4 flex items-center gap-6 text-sm text-ink-500">
          <span><strong className="text-ink-900">{conditions.length}</strong> conditions</span>
          <span><strong className="text-ink-900">{images.length.toLocaleString()}</strong> images indexed</span>
          <span><strong className="text-ink-900">{mvpCount}</strong> MVP-75 coverage</span>
          <span><strong className="text-ink-900">{editorialSlugs.length}</strong> with editorial content</span>
        </div>
      </section>

      <section>
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="text-lg font-semibold text-ink-900">Featured (editorial content available)</h2>
          <Link href="/conditions" className="text-sm text-accent-600 hover:underline">
            Browse all →
          </Link>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {featured.map((c) => (
            <ConditionCard
              key={c.slug}
              condition={c}
              imageCount={imageCountsForCondition(c.slug).total}
              hasEditorialContent
            />
          ))}
          {featured.length === 0 && (
            <div className="col-span-full text-sm text-ink-500">No editorial content yet.</div>
          )}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-ink-900 mb-3">Browse by category</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          <Link
            href="/conditions?tag=mvp"
            className="border border-ink-300/40 bg-white rounded-lg p-4 hover:border-accent-500"
          >
            <div className="font-semibold text-ink-900">MVP 75 conditions</div>
            <div className="text-sm text-ink-500 mt-1">The core reference set</div>
          </Link>
          <Link
            href="/atlas"
            className="border border-ink-300/40 bg-white rounded-lg p-4 hover:border-accent-500"
          >
            <div className="font-semibold text-ink-900">Image atlas</div>
            <div className="text-sm text-ink-500 mt-1">Browse by Fitzpatrick tone and modality</div>
          </Link>
          <Link
            href="/about"
            className="border border-ink-300/40 bg-white rounded-lg p-4 hover:border-accent-500"
          >
            <div className="font-semibold text-ink-900">About this project</div>
            <div className="text-sm text-ink-500 mt-1">Plan, editorial model, data sources</div>
          </Link>
        </div>
      </section>
    </div>
  );
}
