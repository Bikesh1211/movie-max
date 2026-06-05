import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api/response";

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

function getDailySeed(): { seed: number; mediaType: "movie" | "tv" } {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor(
    (now.getTime() - startOfYear.getTime()) / 86_400_000
  );
  const seed = dayOfYear + now.getFullYear() * 365;
  return {
    seed,
    mediaType: seed % 2 === 0 ? "movie" : "tv",
  };
}

export async function GET(_request: NextRequest) {
  const { seed, mediaType } = getDailySeed();
  const endpoint =
    mediaType === "tv" ? "trending/tv/day" : "trending/movie/week";
  const params = new URLSearchParams({
    api_key: API_KEY!,
    language: "en-US",
    page: String((seed % 20) + 1),
  });

  try {
    const res = await fetch(`${TMDB_BASE}/${endpoint}?${params}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return errorResponse("Failed to fetch daily pick");
    const data: { results?: Record<string, unknown>[] } = await res.json();
    const results = data.results || [];
    if (results.length === 0) return errorResponse("No results");

    const index = seed % results.length;
    const item = results[index];

    return successResponse({
      id: item.id,
      title: (item.title as string) || (item.name as string) || "Unknown",
      poster_path: item.poster_path as string | null,
      backdrop_path: item.backdrop_path as string | null,
      overview: (item.overview as string) || "",
      vote_average: (item.vote_average as number) || 0,
      year: (
        (item.release_date as string) ||
        (item.first_air_date as string) ||
        ""
      ).slice(0, 4),
      genre_ids: (item.genre_ids as number[]) || [],
      type: mediaType,
    });
  } catch {
    return errorResponse("Failed to fetch daily pick");
  }
}
