import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api/response";
import { cacheGet, cacheSet } from "@/lib/cache";
import type { TMDBMovieListItem } from "@/lib/tmdb/types";

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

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

  const params = new URLSearchParams({ api_key: API_KEY!, language: "en-US", page });
  if (query) params.set("query", query);
  if (genre) params.set("with_genres", genre);

  try {
    const res = await fetch(`${TMDB_BASE}/${endpoint}?${params}`);
    if (!res.ok) return errorResponse("Failed to fetch movies");
    const data: TMDBListResponse = await res.json();
    cacheSet(cKey, data, ttlForCategory(category, query || undefined));
    return successResponse(data.results, { page: data.page, totalPages: data.total_pages, total: data.total_results }, ttlForCategory(category, query || undefined) / 1000);
  } catch {
    return errorResponse("Failed to fetch movies");
  }
}
