import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api/response";

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const typeParam = searchParams.get("type") || "any";
  const genre = searchParams.get("genre");

  const mediaType = typeParam === "any"
    ? (Math.random() > 0.5 ? "movie" : "tv")
    : typeParam;

  const endpoint = mediaType === "tv" ? "discover/tv" : "discover/movie";
  const params = new URLSearchParams({
    api_key: API_KEY!,
    language: "en-US",
    sort_by: "popularity.desc",
    "vote_count.gte": "50",
  });
  if (genre) params.set("with_genres", genre);

  for (let attempt = 0; attempt < 5; attempt++) {
    params.set("page", String(Math.floor(Math.random() * 500) + 1));

    try {
      const res = await fetch(`${TMDB_BASE}/${endpoint}?${params}`, {
        next: { revalidate: 300 },
      });
      if (!res.ok) continue;
      const data = await res.json();
      const results: Record<string, unknown>[] = data.results || [];
      if (results.length === 0) continue;

      const item = results[Math.floor(Math.random() * results.length)];

      return successResponse({
        id: item.id,
        title: (item.title as string) || (item.name as string) || "Unknown",
        poster_path: item.poster_path as string | null,
        backdrop_path: item.backdrop_path as string | null,
        overview: (item.overview as string) || "",
        vote_average: (item.vote_average as number) || 0,
        year: ((item.release_date as string) || (item.first_air_date as string) || "").slice(0, 4),
        genre_ids: (item.genre_ids as number[]) || [],
        type: mediaType,
      });
    } catch {
      continue;
    }
  }

  return errorResponse("Couldn't find a recommendation. Try different filters.");
}
