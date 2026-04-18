// Dev-only image server. Serves files from DEV_IMAGES_PATH (configured in .env.local),
// which is expected to point at the local dermnetold dataset. Disabled outside of
// development mode. See IMAGES.md §"Tier 4 — Dev-only".

import { NextResponse } from "next/server";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

function devImagesEnabled(): boolean {
  return process.env.NODE_ENV === "development" && process.env.DEV_IMAGES_ENABLED === "true";
}

export async function GET(_req: Request, { params }: { params: { path: string[] } }) {
  if (!devImagesEnabled()) {
    return new NextResponse("Dev images disabled", { status: 404 });
  }
  const root = process.env.DEV_IMAGES_PATH;
  if (!root) {
    return new NextResponse("DEV_IMAGES_PATH not configured", { status: 500 });
  }

  const resolvedRoot = resolve(root);
  const rel = normalize(params.path.join("/"));
  const full = resolve(resolvedRoot, rel);

  // Path traversal protection: resolved path must still be under root.
  if (!full.startsWith(resolvedRoot + "/") && full !== resolvedRoot) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const ext = extname(full).toLowerCase();
  if (!MIME[ext]) {
    return new NextResponse("Unsupported media type", { status: 415 });
  }

  try {
    const s = await stat(full);
    if (!s.isFile()) return new NextResponse("Not found", { status: 404 });
    const buf = await readFile(full);
    return new NextResponse(buf, {
      status: 200,
      headers: {
        "Content-Type": MIME[ext],
        // Cache aggressively in dev — these files don't change
        "Cache-Control": "public, max-age=3600",
        "X-Dev-Only": "true",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
