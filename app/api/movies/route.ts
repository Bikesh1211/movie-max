import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api/response";
import { cacheGet, cacheSet } from "@/lib/cache";
import { tmdbFetch } from "@/lib/tmdb/fetch";
import type { TMDBMovieListItem } from "@/lib/tmdb/types";

interface TMDBListResponse {
  results: TMDBMovieListItem[];
  page: number;
  total_pages: number;
  total_results: number;
}

function cacheKey(category: string, page: string, genre?: string, query?: string): string {
  if (query) return `tmdb:search:${query}:${page}`;
  if (genre) return `tmdb:discover:${genre}:${page}`;
  return `tmdb:${category}:${page}`;
}

function ttlForCategory(category: string, query?: string): number {
  if (query) return 60_000;
  if (category === "trending") return 180_000;
  return 300_000;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query");
  const genre = searchParams.get("genre");
  const category = searchParams.get("category") || "trending";
  const page = String(Number(searchParams.get("page")) || 1);

  const endpoint =
    query ? "search/movie"
    : genre ? "discover/movie"
    : category === "popular" ? "movie/popular"
    : category === "now_playing" ? "movie/now_playing"
    : category === "top_rated" ? "movie/top_rated"
    : category === "upcoming" ? "movie/upcoming"
    : "trending/movie/day";

  const cKey = cacheKey(category, page, genre || undefined, query || undefined);
  const cached = cacheGet<TMDBListResponse>(cKey);
  if (cached) {
    return successResponse(cached.results, { page: cached.page, totalPages: cached.total_pages, total: cached.total_results }, ttlForCategory(category, query || undefined) / 1000);
  }

  const params: Record<string, string> = { language: "en-US", page };
  if (query) params.query = query;
  if (genre) params.with_genres = genre;

  try {
    const res = await tmdbFetch(endpoint, params);
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      console.error(`[TMDB] ${endpoint} returned ${res.status}: ${text.slice(0, 200)}`);
      return errorResponse("Failed to fetch movies");
    }
    const data: TMDBListResponse = await res.json();
    cacheSet(cKey, data, ttlForCategory(category, query || undefined));
    return successResponse(data.results, { page: data.page, totalPages: data.total_pages, total: data.total_results }, ttlForCategory(category, query || undefined) / 1000);
  } catch (error) {
    console.error(`[TMDB] ${endpoint} failed:`, error);
    return errorResponse("Failed to fetch movies");
  }
}
