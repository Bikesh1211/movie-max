import { NextRequest } from "next/server";
import { successResponse, errorResponse, notFound } from "@/lib/api/response";
import { db } from "@/lib/db";
import { movies } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { tmdbFetch } from "@/lib/tmdb/fetch";
import type {
  TMDBMovie,
  TMDBCredits,
  TMDBReleaseDatesResponse,
  TMDBKeywordsResponse,
  TMDBExternalIds,
} from "@/lib/tmdb/types";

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

async function fetchTMDBJson<T>(endpoint: string): Promise<T> {
  const res = await tmdbFetch(endpoint, { language: "en-US" });
  if (!res.ok) throw new Error(`TMDB error: ${res.status}`);
  return res.json();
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
        fetchTMDBJson<TMDBMovie>(`movie/${movieId}`),
        fetchTMDBJson<TMDBCredits>(`movie/${movieId}/credits`),
        fetchTMDBJson<TMDBVideosResponse>(`movie/${movieId}/videos`),
        fetchTMDBJson<TMDBProvidersResponse>(`movie/${movieId}/watch/providers`),
        fetchTMDBJson<TMDBReleaseDatesResponse>(`movie/${movieId}/release_dates`),
        fetchTMDBJson<TMDBKeywordsResponse>(`movie/${movieId}/keywords`),
        fetchTMDBJson<TMDBExternalIds>(`movie/${movieId}/external_ids`),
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
    const cached = await db.select().from(movies).where(eq(movies.id, movieId)).limit(1).then(r => r[0] ?? null);
    if (cached) {
      return successResponse(cached);
    }
    return notFound("Movie not found");
  }
}
