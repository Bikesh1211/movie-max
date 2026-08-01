import type { NextRequest } from "next/server";
import { badRequest } from "@/lib/api/response";
import { cachedJson, cachedErrorJson } from "@/lib/api/cached-response";
import { tmdbFetch } from "@/lib/tmdb/fetch";
import type { TMDBMovieListItem } from "@/lib/tmdb/types";

const LIMIT = 20;
const CACHE_SECONDS = 3_600;

/**
 * Titles TMDB associates with this one.
 *
 * Returns whole list items rather than a hand-picked subset: rails need
 * `backdrop_path` for landscape artwork and `genre_ids` for the hover
 * panel, and trimming them here just forces a second request later.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const movieId = Number(id);
  if (!Number.isInteger(movieId) || movieId <= 0) {
    return badRequest("Invalid movie id");
  }

  try {
    const response = await tmdbFetch(
      `movie/${movieId}/recommendations`,
      { language: "en-US", page: "1" },
      { revalidate: CACHE_SECONDS },
    );
    if (!response.ok) return cachedErrorJson("TMDB error", 502);

    const payload: { results?: TMDBMovieListItem[] } = await response.json();
    return cachedJson((payload.results ?? []).slice(0, LIMIT), undefined, CACHE_SECONDS);
  } catch {
    return cachedErrorJson("Failed to fetch recommendations", 500);
  }
}
