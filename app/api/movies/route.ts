import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api/response";
import { cacheGet, cacheSet } from "@/lib/cache";
import { tmdbFetch } from "@/lib/tmdb/fetch";
import { filterTMDBResults } from "@/lib/content-filter-server";
import type { TMDBMovieListItem } from "@/lib/tmdb/types";

interface TMDBListResponse {
  results: TMDBMovieListItem[];
  page: number;
  total_pages: number;
  total_results: number;
}

/**
 * Query params forwarded to TMDB's `discover/movie`. Whitelisted rather
 * than passed through so a caller can't shape arbitrary upstream calls,
 * and so curated home rows (anime, documentaries, studio collections)
 * have a supported way to express themselves.
 */
const DISCOVER_PARAMS = {
  genre: "with_genres",
  year: "primary_release_year",
  sort_by: "sort_by",
  keywords: "with_keywords",
  companies: "with_companies",
  language: "with_original_language",
  min_votes: "vote_count.gte",
  min_rating: "vote_average.gte",
  released_after: "primary_release_date.gte",
  released_before: "primary_release_date.lte",
} as const;

const CURATED_CATEGORIES = {
  trending: "trending/movie/week",
  popular: "movie/popular",
  top_rated: "movie/top_rated",
  upcoming: "movie/upcoming",
  now_playing: "movie/now_playing",
} as const;

function ttlForCategory(category: string, query?: string): number {
  if (query) return 60_000;
  if (category === "trending" || category === "now_playing") return 180_000;
  return 300_000;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query");
  const category = searchParams.get("category") || "trending";
  const page = String(Number(searchParams.get("page")) || 1);
  const maxRating = searchParams.get("maxRating");

  const discoverOverrides: Record<string, string> = {};
  for (const [param, tmdbKey] of Object.entries(DISCOVER_PARAMS)) {
    const value = searchParams.get(param);
    if (value) discoverOverrides[tmdbKey] = value;
  }

  const hasDiscoverParams = Object.keys(discoverOverrides).length > 0;
  const endpoint = query
    ? "search/movie"
    : hasDiscoverParams
      ? "discover/movie"
      : (CURATED_CATEGORIES[category as keyof typeof CURATED_CATEGORIES] ??
        "discover/movie");

  const params: Record<string, string> = { language: "en-US", page };
  if (query) params.query = query;
  params.include_adult = maxRating === "NC-17" ? "true" : "false";

  if (endpoint === "discover/movie") {
    // Defaults keep discover rows watchable; explicit overrides win.
    params.sort_by = "popularity.desc";
    params["vote_count.gte"] = "200";
    params["vote_average.gte"] = "5.0";
    Object.assign(params, discoverOverrides);
  }

  const cKey = `tmdb:movies:${endpoint}:${new URLSearchParams({
    ...params,
    ...(maxRating ? { maxRating } : {}),
  }).toString()}`;
  const ttl = ttlForCategory(category, query || undefined);

  const cached = cacheGet<TMDBListResponse>(cKey);
  if (cached) {
    return successResponse(
      cached.results,
      { page: cached.page, totalPages: cached.total_pages, total: cached.total_results },
      ttl / 1000,
    );
  }

  try {
    const res = await tmdbFetch(endpoint, params);
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      console.error(`[TMDB] ${endpoint} returned ${res.status}: ${text.slice(0, 200)}`);
      return errorResponse("Failed to fetch movies");
    }
    const data: TMDBListResponse = await res.json();
    const results = maxRating
      ? await filterTMDBResults(data.results, maxRating)
      : data.results;
    cacheSet(cKey, { ...data, results }, ttl);
    return successResponse(
      results,
      { page: data.page, totalPages: data.total_pages, total: data.total_results },
      ttl / 1000,
    );
  } catch (error) {
    console.error(`[TMDB] ${endpoint} failed:`, error);
    return errorResponse("Failed to fetch movies");
  }
}
