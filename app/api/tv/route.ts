import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api/response";
import { cacheGet, cacheSet } from "@/lib/cache";

interface TMDBTVListItem {
  id: number;
  name: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  overview: string;
  genre_ids: number[];
  origin_country: string[];
}

interface TMDBListResponse {
  results: TMDBTVListItem[];
  page: number;
  total_pages: number;
  total_results: number;
}

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

function cacheKey(category: string, page: string, genre?: string): string {
  if (genre) return `tmdb:tv:discover:${genre}:${page}`;
  return `tmdb:tv:${category}:${page}`;
}

function ttlForCategory(category: string): number {
  if (category === "trending") return 180_000;
  return 300_000;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const genre = searchParams.get("genre");
  const category = searchParams.get("category") || "trending";
  const page = String(Number(searchParams.get("page")) || 1);

  const endpoint =
    genre ? "discover/tv"
    : category === "popular" ? "tv/popular"
    : category === "top_rated" ? "tv/top_rated"
    : category === "on_the_air" ? "tv/on_the_air"
    : category === "airing_today" ? "tv/airing_today"
    : "trending/tv/day";

  const cKey = cacheKey(category, page, genre || undefined);
  const cached = cacheGet<TMDBListResponse>(cKey);
  if (cached) {
    return successResponse(cached.results, { page: cached.page, totalPages: cached.total_pages, total: cached.total_results }, ttlForCategory(category) / 1000);
  }

  const params = new URLSearchParams({ api_key: API_KEY!, language: "en-US", page });
  if (genre) params.set("with_genres", genre);

  try {
    const res = await fetch(`${TMDB_BASE}/${endpoint}?${params}`);
    if (!res.ok) return errorResponse("Failed to fetch TV shows");
    const data: TMDBListResponse = await res.json();
    cacheSet(cKey, data, ttlForCategory(category));
    return successResponse(data.results, { page: data.page, totalPages: data.total_pages, total: data.total_results }, ttlForCategory(category) / 1000);
  } catch {
    return errorResponse("Failed to fetch TV shows");
  }
}
