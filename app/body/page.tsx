import Link from "next/link";
import BodyNavigator from "@/components/BodyNavigator";
import ImageGallery from "@/components/ImageGallery";
import {
  getBodySiteStats,
  getImagesByBodySite,
  getConditionsByBodySite,
} from "@/lib/data";
import { BODY_SITE_MAP } from "@/lib/bodySites";

const IMAGE_LIMIT = 24;

export default function BodyPage({ searchParams }: { searchParams: { site?: string } }) {
  const stats = getBodySiteStats();
  const site = searchParams.site ?? null;
  const siteMeta = site ? BODY_SITE_MAP[site] : null;

  const images = site ? getImagesByBodySite(site) : [];
  const conditions = site ? getConditionsByBodySite(site) : [];
  const capped = images.slice(0, IMAGE_LIMIT);

  const totalTagged = Object.values(stats).reduce((sum, s) => sum + s.imageCount, 0);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-ink-900">Browse by body site</h1>
        <p className="text-sm text-ink-500 mt-1 max-w-prose">
          Click a region to filter images by anatomic site. Numbers show image counts from the
          currently loaded data. Coverage is partial — {totalTagged.toLocaleString()} of the full
          library has a body-site tag. Untagged images will be tagged as content is reviewed.
        </p>
      </header>

      <div className="grid lg:grid-cols-2 gap-8 items-start">
        {/* LEFT: sticky body diagram */}
        <div className="lg:sticky lg:top-4">
          <BodyNavigator stats={stats} />
        </div>

        {/* RIGHT: selected site details + gallery */}
        <div>
          {siteMeta ? (
            <section className="space-y-5">
              <div>
                <h2 className="text-xl font-semibold text-ink-900">{siteMeta.label}</h2>
                <p className="text-sm text-ink-500 mt-1">{siteMeta.description}</p>
                <p className="text-xs text-ink-500 mt-2">
                  {images.length.toLocaleString()} image{images.length === 1 ? "" : "s"} ·{" "}
                  {conditions.length} condition{conditions.length === 1 ? "" : "s"} at this site
                </p>
              </div>

              {conditions.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-ink-900 uppercase tracking-wide mb-2">
                    Top conditions at this site
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {conditions.slice(0, 12).map((c) => (
                      <Link
                        key={c.slug}
                        href={`/conditions/${c.slug}`}
                        className="px-3 py-1 text-xs rounded border border-ink-300/40 bg-white hover:border-accent-500"
                      >
                        <span className="font-medium text-ink-900">{c.name}</span>
                        <span className="text-ink-500 ml-1">({c.count})</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-sm font-semibold text-ink-900 uppercase tracking-wide mb-2">
                  Sample images
                </h3>
                <ImageGallery images={capped} columns={3} />
                {images.length > IMAGE_LIMIT && (
                  <p className="mt-2 text-sm text-ink-500">
                    Showing {IMAGE_LIMIT} of {images.length.toLocaleString()} images.{" "}
                    <Link
                      href={`/atlas?condition=${conditions[0]?.slug ?? ""}`}
                      className="text-accent-600 hover:underline"
                    >
                      Browse all in atlas →
                    </Link>
                  </p>
                )}
              </div>
            </section>
          ) : (
            <div className="h-full min-h-[200px] flex items-center justify-center border border-dashed border-ink-300/50 rounded-md p-6 text-center text-sm text-ink-500">
              Click a body region or a chip on the left to load images tagged for that site.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
