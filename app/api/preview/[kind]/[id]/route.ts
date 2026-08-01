import type { NextRequest } from "next/server";
import { badRequest, notFound } from "@/lib/api/response";
import { cachedJson } from "@/lib/api/cached-response";
import { fetchTitlePreview } from "@/lib/tmdb/preview";

/** A day — trailers and certifications effectively never change. */
const CACHE_SECONDS = 86_400;

/**
 * The hover-preview payload for one title.
 *
 * Deliberately its own route rather than a slice of the detail endpoint:
 * this one is triggered by a pointer resting on a card, so it has to be
 * a single upstream call and cacheable at the edge.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ kind: string; id: string }> },
) {
  const { kind, id } = await params;

  if (kind !== "movie" && kind !== "tv") {
    return badRequest("Preview is available for movies and TV shows only");
  }

  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return badRequest("Invalid title id");
  }

  const preview = await fetchTitlePreview(kind, numericId);
  if (!preview) return notFound("Title not found");

  return cachedJson(preview, undefined, CACHE_SECONDS);
}
