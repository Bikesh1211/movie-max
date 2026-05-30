import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api/response";
import type { TMDBMovieImagesResponse } from "@/lib/tmdb/types";

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const tvId = Number(id);
  if (isNaN(tvId)) return errorResponse("Invalid TV show ID", 400);

  try {
    const res = await fetch(
      `${TMDB_BASE}/tv/${tvId}/images?api_key=${API_KEY}&include_image_language=en,null`,
    );
    if (!res.ok) return errorResponse("TV show not found", 404);

    const data: TMDBMovieImagesResponse = await res.json();
    return successResponse({
      backdrops: data.backdrops || [],
      posters: data.posters || [],
    });
  } catch {
    return errorResponse("Failed to fetch images", 500);
  }
}
