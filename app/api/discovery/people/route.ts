import { NextRequest } from "next/server";
import { successResponse } from "@/lib/api/response";
import { getTrendingPeople, getMoviesByPerson } from "@/lib/discovery/queries";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (id) {
    const personId = Number(id);
    const role = searchParams.get("role") as "cast" | "crew" | undefined;
    const movies = await getMoviesByPerson(personId, role);
    return successResponse(movies);
  }

  const role = searchParams.get("role") as "actor" | "director" | undefined;
  const people = await getTrendingPeople(50, role);
  return successResponse(people);
}
