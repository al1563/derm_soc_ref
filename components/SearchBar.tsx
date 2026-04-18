"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { ConditionRow } from "@/lib/types";

export default function SearchBar({ conditions }: { conditions: ConditionRow[] }) {
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    if (!q.trim()) return [];
    const needle = q.toLowerCase();
    return conditions
      .filter((c) => {
        const hay = [c.name, ...(c.synonyms ?? []), ...(c.icd10_codes ?? [])].join(" ").toLowerCase();
        return hay.includes(needle);
      })
      .slice(0, 8);
  }, [q, conditions]);

  return (
    <div className="relative">
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search conditions (name, synonym, ICD-10)…"
        className="w-full px-4 py-3 rounded-lg border border-ink-300/50 text-base focus:outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-100"
      />
      {results.length > 0 && (
        <ul className="absolute z-10 left-0 right-0 mt-1 bg-white border border-ink-300/40 rounded-lg shadow-md overflow-hidden">
          {results.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/conditions/${c.slug}`}
                className="block px-4 py-2 text-sm hover:bg-accent-50"
                onClick={() => setQ("")}
              >
                <span className="font-medium text-ink-900">{c.name}</span>
                {c.one_liner && <span className="text-ink-500"> — {c.one_liner}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
