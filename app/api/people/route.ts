import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api/response";
import { cacheGet, cacheSet } from "@/lib/cache";
import { tmdbFetch } from "@/lib/tmdb/fetch";
import type { TMDBSearchPersonResult } from "@/lib/tmdb/types";

interface TMDBPeopleResponse {
  results: TMDBSearchPersonResult[];
  page: number;
  total_pages: number;
  total_results: number;
}

const CATEGORIES = {
  popular: "person/popular",
  trending: "trending/person/week",
} as const;

const TTL = 21_600_000; // People move slowly — cache for six hours.

/** TMDB-backed people listing that powers the "Popular Actors" rails. */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || "popular";
  const page = String(Number(searchParams.get("page")) || 1);

  const endpoint = CATEGORIES[category as keyof typeof CATEGORIES] ?? CATEGORIES.popular;
  const cKey = `tmdb:people:${endpoint}:${page}`;

  const cached = cacheGet<TMDBPeopleResponse>(cKey);
  if (cached) {
    return successResponse(
      cached.results,
      { page: cached.page, totalPages: cached.total_pages, total: cached.total_results },
      TTL / 1000,
    );
  }

  try {
    const res = await tmdbFetch(endpoint, { language: "en-US", page });
    if (!res.ok) {
      console.error(`[TMDB] ${endpoint} returned ${res.status}`);
      return errorResponse("Failed to fetch people");
    }
    const data: TMDBPeopleResponse = await res.json();
    // TMDB surfaces adult performers in `person/popular`; drop them.
    const results = data.results.filter((person) => !person.adult && person.profile_path);
    cacheSet(cKey, { ...data, results }, TTL);
    return successResponse(
      results,
      { page: data.page, totalPages: data.total_pages, total: data.total_results },
      TTL / 1000,
    );
  } catch (error) {
    console.error(`[TMDB] ${endpoint} failed:`, error);
    return errorResponse("Failed to fetch people");
  }
}
