import Link from "next/link";
import type { ConditionRow } from "@/lib/types";

export default function ConditionCard({
  condition,
  imageCount,
  hasEditorialContent = false,
}: {
  condition: ConditionRow;
  imageCount: number;
  hasEditorialContent?: boolean;
}) {
  return (
    <Link
      href={`/conditions/${condition.slug}`}
      className="block border border-ink-300/40 bg-white rounded-lg p-4 hover:border-accent-500 hover:shadow-sm transition"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-base font-semibold text-ink-900">{condition.name}</h3>
        {hasEditorialContent && (
          <span className="text-[10px] uppercase tracking-wide bg-accent-100 text-accent-700 px-1.5 py-0.5 rounded">
            Editorial
          </span>
        )}
        {condition.is_dev_demo && (
          <span className="text-[10px] uppercase tracking-wide bg-alert-50 text-alert-700 px-1.5 py-0.5 rounded">
            Dev
          </span>
        )}
        {condition.in_mvp_75 && (
          <span className="text-[10px] uppercase tracking-wide bg-ink-900/5 text-ink-700 px-1.5 py-0.5 rounded">
            MVP
          </span>
        )}
      </div>
      {condition.one_liner && (
        <p className="mt-1 text-sm text-ink-500 line-clamp-2">{condition.one_liner}</p>
      )}
      <div className="mt-3 text-xs text-ink-500 flex items-center gap-3">
        <span>{imageCount} image{imageCount === 1 ? "" : "s"}</span>
        {condition.icd10_codes && condition.icd10_codes.length > 0 && (
          <span className="font-mono">{condition.icd10_codes[0]}</span>
        )}
      </div>
    </Link>
  );
}
