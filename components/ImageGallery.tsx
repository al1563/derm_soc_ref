import type { ImageRow } from "@/lib/types";
import { imageSrc } from "@/lib/data";

export default function ImageGallery({
  images,
  columns = 4,
}: {
  images: ImageRow[];
  columns?: 2 | 3 | 4;
}) {
  if (images.length === 0) {
    return (
      <div className="border border-dashed border-ink-300/50 rounded-md p-6 text-center text-sm text-ink-500">
        No images available yet. ISIC JPEGs will be downloaded in a later step.
      </div>
    );
  }

  const gridCls =
    columns === 2 ? "grid-cols-2" : columns === 3 ? "grid-cols-2 md:grid-cols-3" : "grid-cols-2 md:grid-cols-4";

  return (
    <div className={`grid ${gridCls} gap-3`}>
      {images.map((img, i) => {
        const src = imageSrc(img);
        return (
          <figure key={i} className="relative rounded-md overflow-hidden border border-ink-300/30 bg-ink-900/5">
            {src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={src}
                alt={img.alt_text ?? "Clinical image"}
                className="w-full aspect-square object-cover"
                loading="lazy"
              />
            ) : (
              <div className="w-full aspect-square flex items-center justify-center text-center p-2 bg-gradient-to-br from-ink-900/5 to-accent-100/40">
                <div>
                  <svg
                    className="w-8 h-8 mx-auto text-ink-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M3 16l5.586-5.586a2 2 0 012.828 0L17 16m-2-2l1.586-1.586a2 2 0 012.828 0L21 14M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <div className="mt-1 text-[11px] text-ink-500 font-mono">
                    {img.isic_id ?? img.modality}
                  </div>
                  <div className="text-[10px] text-ink-300">Placeholder</div>
                </div>
              </div>
            )}
            <figcaption className="absolute bottom-0 left-0 right-0 bg-ink-900/75 text-white px-2 py-1 text-[10px] flex items-center justify-between gap-2">
              <span className="truncate">
                {img.fitzpatrick_type !== "unknown" ? `Fitz ${img.fitzpatrick_type}` : "Fitz ?"}
                {" · "}
                {img.modality}
              </span>
              <span className="truncate opacity-75">{img.license_type.replace(/_/g, "-")}</span>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}
