import { NextRequest } from "next/server";
import { successResponse } from "@/lib/api/response";
import { getTrendingGenres, getMoviesByGenre } from "@/lib/discovery/queries";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (id) {
    const genreId = Number(id);
    const limit = Math.min(Number(searchParams.get("limit")) || 20, 50);
    const offset = Math.max(Number(searchParams.get("offset")) || 0, 0);
    const movies = await getMoviesByGenre(genreId, limit, offset);
    return successResponse(movies);
  }

  const genres = await getTrendingGenres(50);
  return successResponse(genres);
}
