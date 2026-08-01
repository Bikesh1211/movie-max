import type { NextRequest } from "next/server";
import { badRequest } from "@/lib/api/response";
import { cachedJson, cachedErrorJson } from "@/lib/api/cached-response";
import { tmdbFetch } from "@/lib/tmdb/fetch";
import type { TMDBTVListItem } from "@/lib/tmdb/types";

const LIMIT = 20;
const CACHE_SECONDS = 3_600;

/**
 * Series TMDB considers similar to this one.
 *
 * Carries a `title` alias for `name`, as the recommendations endpoint
 * does, so callers rendering films and television don't have to branch.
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
      `tv/${tvId}/similar`,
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
    return cachedErrorJson("Failed to fetch similar shows", 500);
  }
}
