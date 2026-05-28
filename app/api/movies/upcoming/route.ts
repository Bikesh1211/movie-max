import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api/response";

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

interface TMDBUpcomingItem {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  genre_ids: number[];
  original_language: string;
}

interface TMDBDetail {
  id: number;
  title: string;
  overview: string;
  tagline: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  runtime: number;
  vote_average: number;
  genres: { id: number; name: string }[];
  status: string;
  original_language: string;
}

async function fetchFromTMDB<T>(
  endpoint: string,
  extraParams: Record<string, string> = {},
): Promise<T> {
  const params = new URLSearchParams({
    api_key: API_KEY!,
    language: "en-US",
    ...extraParams,
  });
  const res = await fetch(`${TMDB_BASE}/${endpoint}?${params}`);
  if (!res.ok) throw new Error(`TMDB error: ${res.status}`);
  return res.json();
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = String(Number(searchParams.get("page")) || 1);

  try {
    const listData = await fetchFromTMDB<{
      results: TMDBUpcomingItem[];
      page: number;
      total_pages: number;
      total_results: number;
    }>("movie/upcoming", { page });

    const movies = listData.results || [];
    const now = new Date();

    // Filter out already-released movies, then sort closest-first, take top 10
    const upcoming = [...movies]
      .filter((m) => m.release_date && new Date(m.release_date) > now)
      .sort(
        (a, b) =>
          new Date(a.release_date).getTime() -
          new Date(b.release_date).getTime(),
      )
      .slice(0, 10);

    const enriched = await Promise.all(
      upcoming.map(async (movie) => {
        try {
          const detail = await fetchFromTMDB<TMDBDetail>(
            `movie/${movie.id}`,
          );
          return {
            ...detail,
            daysUntil: Math.max(
              0,
              Math.ceil(
                (new Date(detail.release_date).getTime() - now.getTime()) /
                  (1000 * 60 * 60 * 24),
              ),
            ),
          };
        } catch {
          return {
            ...movie,
            genres: [] as { id: number; name: string }[],
            runtime: null,
            status: null,
            tagline: "",
            original_language: movie.original_language || "",
            daysUntil: Math.max(
              0,
              Math.ceil(
                (new Date(movie.release_date).getTime() - now.getTime()) /
                  (1000 * 60 * 60 * 24),
              ),
            ),
          };
        }
      }),
    );

    return successResponse(enriched, {
      page: listData.page,
      totalPages: listData.total_pages,
      total: listData.total_results,
    });
  } catch {
    return errorResponse("Failed to fetch upcoming movies");
  }
}
