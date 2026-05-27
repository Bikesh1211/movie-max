import { NextRequest } from "next/server";
import { successResponse, errorResponse, notFound } from "@/lib/api/response";

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

async function fetchFromTMDB<T>(endpoint: string): Promise<T> {
  const url = `${TMDB_BASE}/${endpoint}?api_key=${API_KEY}&language=en-US`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`TMDB error: ${res.status}`);
  return res.json();
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const movieId = Number(id);
  if (isNaN(movieId)) return errorResponse("Invalid movie ID", 400);

  try {
    const [movie, credits, videos, providers] = await Promise.all([
      fetchFromTMDB<any>(`movie/${movieId}`),
      fetchFromTMDB<any>(`movie/${movieId}/credits`),
      fetchFromTMDB<any>(`movie/${movieId}/videos`),
      fetchFromTMDB<any>(`movie/${movieId}/watch/providers`),
    ]);

    return successResponse({
      ...movie,
      credits,
      videos: videos.results,
      watchProviders: providers.results,
    });
  } catch {
    return notFound("Movie not found");
  }
}
