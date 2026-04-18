"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { BODY_SITES } from "@/lib/bodySites";
import type { BodySiteSlug } from "@/lib/bodySites";

type Stats = Record<string, { imageCount: number; conditionCount: number }>;

export default function BodyNavigator({ stats }: { stats: Stats }) {
  const router = useRouter();
  const params = useSearchParams();
  const activeSite = params.get("site") as BodySiteSlug | null;

  const go = useCallback(
    (slug: BodySiteSlug | null) => {
      const sp = new URLSearchParams();
      if (slug) sp.set("site", slug);
      router.push(`/body${sp.toString() ? `?${sp.toString()}` : ""}`, { scroll: false });
    },
    [router]
  );

  // Shared helpers
  const fillFor = (slug: BodySiteSlug) => {
    if (activeSite === slug) return "#0891b2"; // accent-500
    const hasImages = (stats[slug]?.imageCount ?? 0) > 0;
    return hasImages ? "#cbd5e1" : "#e5e7eb"; // slate-300 : slate-200
  };

  const Region = ({
    slug,
    children,
  }: {
    slug: BodySiteSlug;
    children: React.ReactNode;
  }) => {
    const count = stats[slug]?.imageCount ?? 0;
    const enabled = count > 0;
    const label = `${BODY_SITES.find((b) => b.slug === slug)?.label}: ${count} images`;
    return (
      <g
        role="button"
        tabIndex={enabled ? 0 : -1}
        aria-label={label}
        aria-pressed={activeSite === slug}
        onClick={() => enabled && go(activeSite === slug ? null : slug)}
        onKeyDown={(e) => {
          if (!enabled) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            go(activeSite === slug ? null : slug);
          }
        }}
        className={`transition-opacity ${enabled ? "cursor-pointer hover:opacity-80" : "cursor-not-allowed opacity-60"}`}
      >
        {children}
      </g>
    );
  };

  // All regions get the same stroke; active state uses darker accent stroke
  const stroke = "#475569"; // slate-600
  const strokeWidth = 1.5;

  return (
    <div className="flex flex-col gap-4">
      <svg
        viewBox="0 0 700 600"
        className="w-full max-w-3xl mx-auto"
        role="img"
        aria-label="Interactive human body diagram — click a region to filter images by body site"
      >
        {/* ===================== ANTERIOR (left figure) ===================== */}
        <text x="150" y="22" textAnchor="middle" className="fill-ink-500 text-xs font-semibold">
          Anterior
        </text>

        {/* Head + neck (anterior) */}
        <Region slug="head-neck">
          <circle cx="150" cy="62" r="32" fill={fillFor("head-neck")} stroke={stroke} strokeWidth={strokeWidth} />
          <rect x="138" y="92" width="24" height="20" rx="4" fill={fillFor("head-neck")} stroke={stroke} strokeWidth={strokeWidth} />
        </Region>

        {/* Anterior torso (chest + abdomen as one region, with shoulders arc) */}
        <Region slug="anterior-torso">
          <path
            d="M 95 130 Q 150 105 205 130 L 205 295 Q 150 310 95 295 Z"
            fill={fillFor("anterior-torso")}
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
        </Region>

        {/* Pelvis / groin (oral-genital, front) */}
        <Region slug="oral-genital">
          <path
            d="M 105 295 L 195 295 L 185 340 L 115 340 Z"
            fill={fillFor("oral-genital")}
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
        </Region>

        {/* Arms (upper extremity) */}
        <Region slug="upper-extremity">
          <rect x="60" y="130" width="32" height="155" rx="14" fill={fillFor("upper-extremity")} stroke={stroke} strokeWidth={strokeWidth} />
          <rect x="208" y="130" width="32" height="155" rx="14" fill={fillFor("upper-extremity")} stroke={stroke} strokeWidth={strokeWidth} />
        </Region>

        {/* Hands (palms-soles) */}
        <Region slug="palms-soles">
          <ellipse cx="76" cy="300" rx="18" ry="14" fill={fillFor("palms-soles")} stroke={stroke} strokeWidth={strokeWidth} />
          <ellipse cx="224" cy="300" rx="18" ry="14" fill={fillFor("palms-soles")} stroke={stroke} strokeWidth={strokeWidth} />
        </Region>

        {/* Legs (lower extremity) */}
        <Region slug="lower-extremity">
          <rect x="108" y="340" width="38" height="180" rx="14" fill={fillFor("lower-extremity")} stroke={stroke} strokeWidth={strokeWidth} />
          <rect x="154" y="340" width="38" height="180" rx="14" fill={fillFor("lower-extremity")} stroke={stroke} strokeWidth={strokeWidth} />
        </Region>

        {/* Feet (palms-soles) */}
        <Region slug="palms-soles">
          <ellipse cx="127" cy="535" rx="22" ry="11" fill={fillFor("palms-soles")} stroke={stroke} strokeWidth={strokeWidth} />
          <ellipse cx="173" cy="535" rx="22" ry="11" fill={fillFor("palms-soles")} stroke={stroke} strokeWidth={strokeWidth} />
        </Region>

        {/* ===================== POSTERIOR (right figure) ===================== */}
        <text x="450" y="22" textAnchor="middle" className="fill-ink-500 text-xs font-semibold">
          Posterior
        </text>

        <Region slug="head-neck">
          <circle cx="450" cy="62" r="32" fill={fillFor("head-neck")} stroke={stroke} strokeWidth={strokeWidth} />
          <rect x="438" y="92" width="24" height="20" rx="4" fill={fillFor("head-neck")} stroke={stroke} strokeWidth={strokeWidth} />
        </Region>

        {/* Posterior torso */}
        <Region slug="posterior-torso">
          <path
            d="M 395 130 Q 450 105 505 130 L 505 295 Q 450 310 395 295 Z"
            fill={fillFor("posterior-torso")}
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
        </Region>

        {/* Buttocks → oral-genital bucket for ISIC alignment */}
        <Region slug="oral-genital">
          <path
            d="M 405 295 L 495 295 L 485 340 L 415 340 Z"
            fill={fillFor("oral-genital")}
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
        </Region>

        <Region slug="upper-extremity">
          <rect x="360" y="130" width="32" height="155" rx="14" fill={fillFor("upper-extremity")} stroke={stroke} strokeWidth={strokeWidth} />
          <rect x="508" y="130" width="32" height="155" rx="14" fill={fillFor("upper-extremity")} stroke={stroke} strokeWidth={strokeWidth} />
        </Region>

        <Region slug="palms-soles">
          <ellipse cx="376" cy="300" rx="18" ry="14" fill={fillFor("palms-soles")} stroke={stroke} strokeWidth={strokeWidth} />
          <ellipse cx="524" cy="300" rx="18" ry="14" fill={fillFor("palms-soles")} stroke={stroke} strokeWidth={strokeWidth} />
        </Region>

        <Region slug="lower-extremity">
          <rect x="408" y="340" width="38" height="180" rx="14" fill={fillFor("lower-extremity")} stroke={stroke} strokeWidth={strokeWidth} />
          <rect x="454" y="340" width="38" height="180" rx="14" fill={fillFor("lower-extremity")} stroke={stroke} strokeWidth={strokeWidth} />
        </Region>

        <Region slug="palms-soles">
          <ellipse cx="427" cy="535" rx="22" ry="11" fill={fillFor("palms-soles")} stroke={stroke} strokeWidth={strokeWidth} />
          <ellipse cx="473" cy="535" rx="22" ry="11" fill={fillFor("palms-soles")} stroke={stroke} strokeWidth={strokeWidth} />
        </Region>

        {/* ===================== Image-count badges ===================== */}
        {/* Rendered after shapes so they sit on top. */}
        {(() => {
          const badges: { x: number; y: number; slug: BodySiteSlug }[] = [
            { slug: "head-neck", x: 150, y: 62 },
            { slug: "anterior-torso", x: 150, y: 210 },
            { slug: "posterior-torso", x: 450, y: 210 },
            { slug: "upper-extremity", x: 76, y: 210 },
            { slug: "lower-extremity", x: 127, y: 430 },
            { slug: "palms-soles", x: 76, y: 300 },
            { slug: "oral-genital", x: 150, y: 320 },
          ];
          return badges.map(({ x, y, slug }) => {
            const count = stats[slug]?.imageCount ?? 0;
            if (count === 0) return null;
            return (
              <g key={`${slug}-${x}`} pointerEvents="none">
                <text
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className={`text-[10px] font-semibold ${activeSite === slug ? "fill-white" : "fill-ink-700"}`}
                >
                  {count.toLocaleString()}
                </text>
              </g>
            );
          });
        })()}
      </svg>

      {/* Fallback chip list for nails (not on the figure) + mobile tap targets */}
      <div className="flex flex-wrap gap-2 justify-center">
        {BODY_SITES.map((b) => {
          const count = stats[b.slug]?.imageCount ?? 0;
          const active = activeSite === b.slug;
          const disabled = count === 0;
          return (
            <button
              key={b.slug}
              onClick={() => !disabled && go(active ? null : b.slug)}
              disabled={disabled}
              className={`px-3 py-1.5 text-xs rounded-full border transition ${
                active
                  ? "bg-accent-500 text-white border-accent-500"
                  : disabled
                  ? "bg-ink-900/5 text-ink-300 border-ink-300/30 cursor-not-allowed"
                  : "bg-white text-ink-700 border-ink-300/40 hover:border-accent-500"
              }`}
            >
              {b.shortLabel} {count > 0 && <span className="opacity-70">· {count}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
