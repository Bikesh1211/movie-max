import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api/response";

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const movieId = Number(id);
    if (isNaN(movieId)) return errorResponse("Invalid movie ID", 400);

    const url = `${TMDB_BASE}/movie/${movieId}/recommendations?api_key=${API_KEY}&language=en-US&page=1`;
    const res = await fetch(url);
    if (!res.ok) return errorResponse("TMDB error", 502);

    const data = await res.json();
    const results = (data.results || []).slice(0, 12).map((m: Record<string, unknown>) => ({
      id: m.id,
      title: m.title,
      poster_path: m.poster_path,
      release_date: m.release_date,
      vote_average: m.vote_average,
    }));

    return successResponse(results);
  } catch {
    return errorResponse("Failed to fetch recommendations", 500);
  }
}
