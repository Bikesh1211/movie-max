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
    const tvId = Number(id);
    if (isNaN(tvId)) return errorResponse("Invalid TV ID", 400);

    const url = `${TMDB_BASE}/tv/${tvId}/recommendations?api_key=${API_KEY}&language=en-US&page=1`;
    const res = await fetch(url);
    if (!res.ok) return errorResponse("TMDB error", 502);

    const data = await res.json();
    const results = (data.results || []).slice(0, 12).map((s: any) => ({
      id: s.id,
      title: s.name,
      poster_path: s.poster_path,
      release_date: s.first_air_date,
      vote_average: s.vote_average,
    }));

    return successResponse(results);
  } catch {
    return errorResponse("Failed to fetch recommendations", 500);
  }
}
