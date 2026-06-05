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

function cacheKey(category: string, page: string, maxRating: string | undefined, genre?: string, query?: string, year?: string, sortBy?: string): string {
  const parts = [category, page, maxRating || "none"];
  if (query) parts.push(`q:${query}`);
  if (genre) parts.push(`g:${genre}`);
  if (year) parts.push(`y:${year}`);
  if (sortBy) parts.push(`s:${sortBy}`);
  return `tmdb:${parts.join(":")}`;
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
  const maxRating = searchParams.get("maxRating");
  const year = searchParams.get("year");
  const sortBy = searchParams.get("sort_by");

  const hasDiscoverParams = genre || year || sortBy;

  const endpoint =
    query ? "search/movie"
    : hasDiscoverParams ? "discover/movie"
    : category === "trending" ? "trending/movie/week"
    : category === "popular" ? "movie/popular"
    : category === "top_rated" ? "movie/top_rated"
    : category === "upcoming" ? "movie/upcoming"
    : "discover/movie";

  const cKey = cacheKey(category, page, maxRating || undefined, genre || undefined, query || undefined, year || undefined, sortBy || undefined);
  const cached = cacheGet<TMDBListResponse>(cKey);
  if (cached) {
    return successResponse(cached.results, { page: cached.page, totalPages: cached.total_pages, total: cached.total_results }, ttlForCategory(category, query || undefined) / 1000);
  }

  const params: Record<string, string> = { language: "en-US", page };
  if (query) params.query = query;
  if (genre && endpoint === "discover/movie") params.with_genres = genre;
  if (year && endpoint === "discover/movie") params.primary_release_year = year;
  if (sortBy && endpoint === "discover/movie") params.sort_by = sortBy;
  params.include_adult = maxRating === "NC-17" ? "true" : "false";

  if (endpoint === "discover/movie") {
    if (!sortBy) params.sort_by = "popularity.desc";
    params["vote_count.gte"] = "200";
    params["vote_average.gte"] = "5.0";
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
    cacheSet(cKey, { ...data, results }, ttlForCategory(category, query || undefined));
    return successResponse(results, { page: data.page, totalPages: data.total_pages, total: data.total_results }, ttlForCategory(category, query || undefined) / 1000);
  } catch (error) {
    console.error(`[TMDB] ${endpoint} failed:`, error);
    return errorResponse("Failed to fetch movies");
  }
}
