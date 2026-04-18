import ConditionCard from "@/components/ConditionCard";
import SearchBar from "@/components/SearchBar";
import { getAllConditions, imageCountsForCondition } from "@/lib/data";
import { editorialContent } from "@/lib/content";

export default function ConditionsListPage({ searchParams }: { searchParams: { tag?: string } }) {
  const all = getAllConditions();
  const editorialSlugs = new Set(Object.keys(editorialContent));

  const filtered =
    searchParams.tag === "mvp"
      ? all.filter((c) => c.in_mvp_75)
      : searchParams.tag === "dev"
      ? all.filter((c) => c.is_dev_demo)
      : all;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink-900">All conditions</h1>
        <p className="text-sm text-ink-500 mt-1">
          {filtered.length} of {all.length} conditions.
          {searchParams.tag && <> Filtered: <code>{searchParams.tag}</code>.</>}
        </p>
      </div>
      <SearchBar conditions={all} />
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((c) => (
          <ConditionCard
            key={c.slug}
            condition={c}
            imageCount={imageCountsForCondition(c.slug).total}
            hasEditorialContent={editorialSlugs.has(c.slug)}
          />
        ))}
      </div>
    </div>
  );
}
