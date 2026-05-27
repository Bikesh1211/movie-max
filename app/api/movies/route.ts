import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { movies, users, reviews as reviewsTable } from "@/lib/db/schema";
import { successResponse, errorResponse } from "@/lib/api/response";
import { eq, sql } from "drizzle-orm";

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

async function fetchFromTMDB<T>(endpoint: string): Promise<T> {
  const url = `${TMDB_BASE}/${endpoint}?api_key=${API_KEY}&language=en-US`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`TMDB error: ${res.status}`);
  return res.json();
}

async function ensureMovie(movieId: number) {
  const existing = await db.select().from(movies).where(eq(movies.id, movieId)).limit(1);
  if (existing.length > 0) return existing[0];

  const tmdbMovie = await fetchFromTMDB<any>(`movie/${movieId}`);
  await db.insert(movies).values({
    id: tmdbMovie.id,
    title: tmdbMovie.title,
    overview: tmdbMovie.overview,
    posterPath: tmdbMovie.poster_path,
    backdropPath: tmdbMovie.backdrop_path,
    releaseDate: tmdbMovie.release_date,
    voteAverage: tmdbMovie.vote_average ?? 0,
    runtime: tmdbMovie.runtime,
    genres: tmdbMovie.genres || [],
  });

  return (await db.select().from(movies).where(eq(movies.id, movieId)).limit(1))[0];
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query");
  const genre = searchParams.get("genre");
  const category = searchParams.get("category") || "trending";
  const page = Number(searchParams.get("page")) || 1;

  try {
    if (query) {
      const data = await fetchFromTMDB<any>(
        `search/movie?query=${encodeURIComponent(query)}&page=${page}`,
      );
      return successResponse(data.results, { page: data.page, totalPages: data.total_pages, total: data.total_results });
    }

    if (genre) {
      const data = await fetchFromTMDB<any>(
        `discover/movie?with_genres=${genre}&page=${page}`,
      );
      return successResponse(data.results, { page: data.page, totalPages: data.total_pages, total: data.total_results });
    }

    const endpoint =
      category === "popular"
        ? "movie/popular"
        : category === "now_playing"
          ? "movie/now_playing"
          : category === "top_rated"
            ? "movie/top_rated"
            : category === "upcoming"
              ? "movie/upcoming"
              : "trending/movie/day";

    const data = await fetchFromTMDB<any>(`${endpoint}&page=${page}`);
    return successResponse(data.results, { page: data.page, totalPages: data.total_pages, total: data.total_results });
  } catch (err) {
    return errorResponse("Failed to fetch movies");
  }
}
