import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api/response";
import { cacheGet, cacheSet } from "@/lib/cache";
import { tmdbFetch } from "@/lib/tmdb/fetch";
import type { TMDBTVListItem } from "@/lib/tmdb/types";

interface TMDBListResponse {
  results: TMDBTVListItem[];
  page: number;
  total_pages: number;
  total_results: number;
}

/** Mirrors the movie route's whitelist — see the note there. */
const DISCOVER_PARAMS = {
  genre: "with_genres",
  sort_by: "sort_by",
  keywords: "with_keywords",
  networks: "with_networks",
  companies: "with_companies",
  language: "with_original_language",
  min_votes: "vote_count.gte",
  min_rating: "vote_average.gte",
  first_air_after: "first_air_date.gte",
} as const;

const CURATED_CATEGORIES = {
  trending: "trending/tv/day",
  popular: "tv/popular",
  top_rated: "tv/top_rated",
  on_the_air: "tv/on_the_air",
  airing_today: "tv/airing_today",
} as const;

function ttlForCategory(category: string, query?: string): number {
  if (query) return 60_000;
  if (category === "trending" || category === "airing_today") return 180_000;
  return 300_000;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query");
  const category = searchParams.get("category") || "trending";
  const page = String(Number(searchParams.get("page")) || 1);

  const discoverOverrides: Record<string, string> = {};
  for (const [param, tmdbKey] of Object.entries(DISCOVER_PARAMS)) {
    const value = searchParams.get(param);
    if (value) discoverOverrides[tmdbKey] = value;
  }

  const hasDiscoverParams = Object.keys(discoverOverrides).length > 0;
  const endpoint = query
    ? "search/tv"
    : hasDiscoverParams
      ? "discover/tv"
      : (CURATED_CATEGORIES[category as keyof typeof CURATED_CATEGORIES] ??
        "trending/tv/day");

  const params: Record<string, string> = { language: "en-US", page };
  if (query) params.query = query;

  if (endpoint === "discover/tv") {
    params.sort_by = "popularity.desc";
    params["vote_count.gte"] = "100";
    Object.assign(params, discoverOverrides);
  }

  const cKey = `tmdb:tv:${endpoint}:${new URLSearchParams(params).toString()}`;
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
      return errorResponse("Failed to fetch TV shows");
    }
    const data: TMDBListResponse = await res.json();
    cacheSet(cKey, data, ttl);
    return successResponse(
      data.results,
      { page: data.page, totalPages: data.total_pages, total: data.total_results },
      ttl / 1000,
    );
  } catch (error) {
    console.error(`[TMDB] ${endpoint} failed:`, error);
    return errorResponse("Failed to fetch TV shows");
  }
}
