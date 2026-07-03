import { NextRequest } from "next/server";
import { successResponse, errorResponse, notFound } from "@/lib/api/response";
import type { TMDBTVSeasonDetail } from "@/lib/tmdb/types";

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; seasonNumber: string }> },
) {
  const { id, seasonNumber } = await params;
  const tvId = Number(id);
  const seasonNum = Number(seasonNumber);

  if (isNaN(tvId)) return errorResponse("Invalid TV show ID", 400);
  if (isNaN(seasonNum) || seasonNum < 0) return errorResponse("Invalid season number", 400);

  const url = `${TMDB_BASE}/tv/${tvId}/season/${seasonNum}?api_key=${API_KEY}&language=en-US`;

  try {
    const res = await fetch(url);
    if (!res.ok) {
      if (res.status === 404) return notFound("Season not found");
      return errorResponse(`TMDB error: ${res.status}`, res.status);
    }
    const data: TMDBTVSeasonDetail = await res.json();
    return successResponse(data);
  } catch {
    return errorResponse("Failed to fetch season data", 500);
  }
}
