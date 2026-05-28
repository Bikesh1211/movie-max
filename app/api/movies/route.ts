import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api/response";
import type { TMDBMovieListItem } from "@/lib/tmdb/types";

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

async function fetchFromTMDB<T>(endpoint: string, queryParams: Record<string, string> = {}): Promise<T> {
  const params = new URLSearchParams({ api_key: API_KEY!, language: "en-US", ...queryParams });
  const url = `${TMDB_BASE}/${endpoint}?${params}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`TMDB error: ${res.status}`);
  return res.json();
}

interface TMDBListResponse {
  results: TMDBMovieListItem[];
  page: number;
  total_pages: number;
  total_results: number;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query");
  const genre = searchParams.get("genre");
  const category = searchParams.get("category") || "trending";
  const page = String(Number(searchParams.get("page")) || 1);

  try {
    if (query) {
      const data = await fetchFromTMDB<TMDBListResponse>("search/movie", { query, page });
      return successResponse(data.results, { page: data.page, totalPages: data.total_pages, total: data.total_results });
    }

    if (genre) {
      const data = await fetchFromTMDB<TMDBListResponse>("discover/movie", { with_genres: genre, page });
      return successResponse(data.results, { page: data.page, totalPages: data.total_pages, total: data.total_results });
    }

    const endpoint =
      category === "popular"
        ? "movie/popular"
        : category === "now_playing"
          ? "movie/now_playing"
          : category === "top_rated"
            ? "movie/top_rated"
            : category === "upcoming"
              ? "movie/upcoming"
              : "trending/movie/day";

    const data = await fetchFromTMDB<TMDBListResponse>(endpoint, { page });
    return successResponse(data.results, { page: data.page, totalPages: data.total_pages, total: data.total_results });
  } catch {
    return errorResponse("Failed to fetch movies");
  }
}
