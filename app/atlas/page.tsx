import ImageGallery from "@/components/ImageGallery";
import { allVisibleImages, getAllConditions } from "@/lib/data";
import type { Fitzpatrick, Modality } from "@/lib/types";

export default function AtlasPage({ searchParams }: { searchParams: { fitz?: string; modality?: string; condition?: string } }) {
  let imgs = allVisibleImages();
  const conditions = getAllConditions();

  const fitzFilter = searchParams.fitz as Fitzpatrick | undefined;
  const modalityFilter = searchParams.modality as Modality | undefined;
  const conditionFilter = searchParams.condition;

  if (fitzFilter) imgs = imgs.filter((i) => i.fitzpatrick_type === fitzFilter);
  if (modalityFilter) imgs = imgs.filter((i) => i.modality === modalityFilter);
  if (conditionFilter) imgs = imgs.filter((i) => i.condition_slug === conditionFilter);

  // Cap for render perf — the full set is ~30k
  const capped = imgs.slice(0, 120);

  const filterLink = (params: Record<string, string | undefined>) => {
    const sp = new URLSearchParams();
    const merged: Record<string, string | undefined> = {
      fitz: fitzFilter,
      modality: modalityFilter,
      condition: conditionFilter,
      ...params,
    };
    for (const [k, v] of Object.entries(merged)) if (v) sp.set(k, v);
    return `/atlas${sp.toString() ? `?${sp.toString()}` : ""}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink-900">Image atlas</h1>
        <p className="text-sm text-ink-500 mt-1">
          {imgs.length.toLocaleString()} matching images. Showing first {Math.min(capped.length, imgs.length)}.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 text-sm">
        <span className="text-ink-500 self-center">Fitzpatrick:</span>
        {(["I", "II", "III", "IV", "V", "VI", "unknown"] as const).map((f) => (
          <a
            key={f}
            href={filterLink({ fitz: fitzFilter === f ? undefined : f })}
            className={`px-2 py-1 border rounded ${
              fitzFilter === f ? "bg-accent-500 text-white border-accent-500" : "border-ink-300/40 text-ink-700"
            }`}
          >
            {f}
          </a>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 text-sm">
        <span className="text-ink-500 self-center">Modality:</span>
        {(["clinical", "dermoscopy", "histopathology"] as const).map((m) => (
          <a
            key={m}
            href={filterLink({ modality: modalityFilter === m ? undefined : m })}
            className={`px-2 py-1 border rounded ${
              modalityFilter === m ? "bg-accent-500 text-white border-accent-500" : "border-ink-300/40 text-ink-700"
            }`}
          >
            {m}
          </a>
        ))}
      </div>

      {conditionFilter && (
        <div className="text-sm text-ink-500">
          Condition: <code>{conditionFilter}</code>{" "}
          <a href={filterLink({ condition: undefined })} className="text-accent-600 hover:underline">
            clear
          </a>
        </div>
      )}

      <ImageGallery images={capped} columns={4} />
    </div>
  );
}
