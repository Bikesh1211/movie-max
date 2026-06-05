import { NextRequest } from "next/server";
import { successResponse } from "@/lib/api/response";
import { getTrendingGenres, getTrendingCompanies, getTrendingCollections, getTrendingPeople } from "@/lib/discovery/queries";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "all";

  const result: Record<string, unknown> = {};

  if (type === "all" || type === "genres") result.genres = await getTrendingGenres(12);
  if (type === "all" || type === "studios") result.studios = await getTrendingCompanies(10, true);
  if (type === "all" || type === "collections") result.collections = await getTrendingCollections(10);
  if (type === "all" || type === "actors") result.actors = await getTrendingPeople(10, "actor");
  if (type === "all" || type === "directors") result.directors = await getTrendingPeople(10, "director");

  return successResponse(result);
}
