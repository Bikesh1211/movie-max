import { NextRequest } from "next/server";
import { successResponse, errorResponse, notFound } from "@/lib/api/response";
import { db } from "@/lib/db";
import { movies } from "@/lib/db/schema";
import type {
  TMDBMovie,
  TMDBCredits,
  TMDBReleaseDatesResponse,
  TMDBKeywordsResponse,
  TMDBExternalIds,
} from "@/lib/tmdb/types";

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

async function fetchFromTMDB<T>(endpoint: string): Promise<T> {
  const url = `${TMDB_BASE}/${endpoint}?api_key=${API_KEY}&language=en-US`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`TMDB error: ${res.status}`);
  return res.json();
}

interface TMDBVideosResponse {
  results: { key: string; name: string; site: string; type: string }[];
}

interface TMDBProvidersResponse {
  results: Record<string, {
    flatrate?: { provider_name: string; logo_path: string; provider_id: number }[];
    rent?: { provider_name: string; logo_path: string; provider_id: number }[];
    buy?: { provider_name: string; logo_path: string; provider_id: number }[];
  }>;
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const movieId = Number(id);
  if (isNaN(movieId)) return errorResponse("Invalid movie ID", 400);

  try {
    const [movie, credits, videos, providers, releaseDates, keywords, externalIds] =
      await Promise.all([
        fetchFromTMDB<TMDBMovie>(`movie/${movieId}`),
        fetchFromTMDB<TMDBCredits>(`movie/${movieId}/credits`),
        fetchFromTMDB<TMDBVideosResponse>(`movie/${movieId}/videos`),
        fetchFromTMDB<TMDBProvidersResponse>(`movie/${movieId}/watch/providers`),
        fetchFromTMDB<TMDBReleaseDatesResponse>(`movie/${movieId}/release_dates`),
        fetchFromTMDB<TMDBKeywordsResponse>(`movie/${movieId}/keywords`),
        fetchFromTMDB<TMDBExternalIds>(`movie/${movieId}/external_ids`),
      ]);

    const trailer = videos.results.find(
      (v) => v.site === "YouTube" && v.type === "Trailer",
    );

    await db
      .insert(movies)
      .values({
        id: movie.id,
        title: movie.title,
        overview: movie.overview,
        posterPath: movie.poster_path,
        backdropPath: movie.backdrop_path,
        releaseDate: movie.release_date,
        voteAverage: movie.vote_average,
        runtime: movie.runtime,
        genres: movie.genres,
        trailerKey: trailer?.key ?? null,
        trailerName: trailer?.name ?? null,
      })
      .onConflictDoUpdate({
        target: movies.id,
        set: {
          title: movie.title,
          overview: movie.overview,
          posterPath: movie.poster_path,
          backdropPath: movie.backdrop_path,
          releaseDate: movie.release_date,
          voteAverage: movie.vote_average,
          runtime: movie.runtime,
          genres: movie.genres,
          trailerKey: trailer?.key ?? null,
          trailerName: trailer?.name ?? null,
        },
      });

    return successResponse({
      ...movie,
      credits,
      videos: videos.results,
      watchProviders: providers.results,
      releaseDates: releaseDates.results,
      keywords: keywords.keywords,
      externalIds,
    });
  } catch {
    return notFound("Movie not found");
  }
}
