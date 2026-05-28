import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api/response";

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
  try {
    const { id } = await params;
    const personId = Number(id);
    if (isNaN(personId)) return errorResponse("Invalid person ID", 400);

    const [person, movieCredits] = await Promise.all([
      fetchFromTMDB<any>(`person/${personId}`),
      fetchFromTMDB<any>(`person/${personId}/movie_credits`),
    ]);

    return successResponse({
      person: {
        id: person.id,
        name: person.name,
        biography: person.biography,
        profile_path: person.profile_path,
        birthday: person.birthday,
        deathday: person.deathday,
        place_of_birth: person.place_of_birth,
        known_for_department: person.known_for_department,
      },
      credits: {
        cast: (movieCredits.cast || []).slice(0, 40),
        crew: (movieCredits.crew || []).slice(0, 40),
      },
    });
  } catch {
    return errorResponse("Failed to fetch person", 500);
  }
}
