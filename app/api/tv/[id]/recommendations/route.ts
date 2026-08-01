import type { NextRequest } from "next/server";
import { badRequest } from "@/lib/api/response";
import { cachedJson, cachedErrorJson } from "@/lib/api/cached-response";
import { tmdbFetch } from "@/lib/tmdb/fetch";
import type { TMDBTVListItem } from "@/lib/tmdb/types";

const LIMIT = 20;
const CACHE_SECONDS = 3_600;

/**
 * Series TMDB associates with this one.
 *
 * Whole list items, plus a `title` alias for `name` — TMDB names the
 * same field differently on the film and television endpoints, and
 * callers that render both shouldn't have to care which one they got.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const tvId = Number(id);
  if (!Number.isInteger(tvId) || tvId <= 0) {
    return badRequest("Invalid TV id");
  }

  try {
    const response = await tmdbFetch(
      `tv/${tvId}/recommendations`,
      { language: "en-US", page: "1" },
      { revalidate: CACHE_SECONDS },
    );
    if (!response.ok) return cachedErrorJson("TMDB error", 502);

    const payload: { results?: TMDBTVListItem[] } = await response.json();
    const results = (payload.results ?? []).slice(0, LIMIT).map((show) => ({
      ...show,
      title: show.name,
      release_date: show.first_air_date,
    }));

    return cachedJson(results, undefined, CACHE_SECONDS);
  } catch {
    return cachedErrorJson("Failed to fetch recommendations", 500);
  }
}
