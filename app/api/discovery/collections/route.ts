import { NextRequest } from "next/server";
import { successResponse } from "@/lib/api/response";
import { getTrendingCollections, getMoviesByCollection } from "@/lib/discovery/queries";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (id) {
    const collectionId = Number(id);
    const movies = await getMoviesByCollection(collectionId);
    return successResponse(movies);
  }

  const collections = await getTrendingCollections(50);
  return successResponse(collections);
}
