import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { userMovieEntries, movies } from "@/lib/db/schema";
import {
  successResponse,
  createdResponse,
  unauthorized,
  badRequest,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, and, desc, sql } from "drizzle-orm";
import { logActivity } from "@/lib/activity";
import { addXP } from "@/lib/xp";
import type { TMDBMovie } from "@/lib/tmdb/types";

const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

async function ensureMovieExists(movieId: number): Promise<void> {
  const existing = await db
    .select({ id: movies.id })
    .from(movies)
    .where(eq(movies.id, movieId))
    .limit(1)
    .then((r) => r[0]);

  if (existing) return;

  const url = `${TMDB_BASE}/movie/${movieId}?api_key=${TMDB_API_KEY}&language=en-US`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`TMDB error: ${res.status}`);
  const movie = (await res.json()) as TMDBMovie;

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
      genres: movie.genres,
    })
    .onConflictDoNothing({ target: movies.id });
}

export type Status = "plan_to_watch" | "watching" | "watched";

// GET /api/user-movies — list current user's entries
export async function GET(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { searchParams } = new URL(request.url);
  const statusFilter = searchParams.get("status") as Status | null;
  const limitParam = searchParams.get("limit");
  const limit = limitParam ? Number(limitParam) : null;

  const conditions = [eq(userMovieEntries.userId, userId)];

  if (statusFilter && ["plan_to_watch", "watching", "watched"].includes(statusFilter)) {
    conditions.push(eq(userMovieEntries.status, statusFilter));
  }

  const rawSql = db
    .select({
      id: userMovieEntries.id,
      status: userMovieEntries.status,
      rating: userMovieEntries.rating,
      watchedAt: userMovieEntries.watchedAt,
      review: userMovieEntries.review,
      isPrivate: userMovieEntries.isPrivate,
      createdAt: userMovieEntries.createdAt,
      movie: {
        id: movies.id,
        title: movies.title,
        posterPath: movies.posterPath,
        releaseDate: movies.releaseDate,
        voteAverage: movies.voteAverage,
      },
    })
    .from(userMovieEntries)
    .innerJoin(movies, eq(userMovieEntries.movieId, movies.id))
    .where(and(...conditions))
    .orderBy(desc(userMovieEntries.watchedAt), desc(userMovieEntries.createdAt));

  const entries = limit ? await rawSql.limit(limit) : await rawSql;

  return successResponse(entries);
}

// POST /api/user-movies — create or update an entry
export async function POST(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const body = await request.json();
  const { movieId, status, rating, watchedAt, review, isPrivate } = body as {
    movieId?: number;
    status?: Status;
    rating?: number | null;
    watchedAt?: string | null;
    review?: string | null;
    isPrivate?: boolean;
  };

  if (!movieId) return badRequest("movieId is required");
  if (status && !["plan_to_watch", "watching", "watched"].includes(status)) {
    return badRequest("Invalid status");
  }
  if (rating !== undefined && rating !== null && (rating < 1 || rating > 5)) {
    return badRequest("Rating must be between 1 and 5");
  }

  // Ensure the movie exists in the local DB (fetch from TMDB if needed)
  await ensureMovieExists(Number(movieId));

  // Check existing
  const existing = await db
    .select()
    .from(userMovieEntries)
    .where(
      and(
        eq(userMovieEntries.userId, userId),
        eq(userMovieEntries.movieId, Number(movieId)),
      ),
    )
    .limit(1)
    .then((r) => r[0] || null);

  const now = new Date();
  const finalStatus = status || "plan_to_watch";

  let entry;
  if (existing) {
    [entry] = await db
      .update(userMovieEntries)
      .set({
        status: finalStatus,
        rating: rating !== undefined ? rating : existing.rating,
        watchedAt:
          finalStatus === "watched"
            ? watchedAt
              ? new Date(watchedAt)
              : existing.watchedAt || now
            : null,
        review: review !== undefined ? review : existing.review,
        isPrivate: isPrivate !== undefined ? isPrivate : existing.isPrivate,
        updatedAt: now,
      })
      .where(eq(userMovieEntries.id, existing.id))
      .returning();
  } else {
    [entry] = await db
      .insert(userMovieEntries)
      .values({
        userId,
        movieId: Number(movieId),
        status: finalStatus,
        rating: rating || null,
        watchedAt:
          finalStatus === "watched"
            ? watchedAt
              ? new Date(watchedAt)
              : now
            : null,
        review: review || null,
        isPrivate: isPrivate || false,
      })
      .returning();
  }

  // Get movie info for activity
  const movie = await db
    .select({ title: movies.title, posterPath: movies.posterPath })
    .from(movies)
    .where(eq(movies.id, Number(movieId)))
    .limit(1)
    .then((r) => r[0]);

  if (finalStatus === "watched" && rating) {
    logActivity(userId, "rating", {
      movieId: Number(movieId),
      rating,
      movieTitle: movie?.title,
      moviePoster: movie?.posterPath,
    }).catch(() => {});
  } else if (finalStatus === "plan_to_watch") {
    logActivity(userId, "watchlist_add", {
      movieId: Number(movieId),
      movieTitle: movie?.title,
      moviePoster: movie?.posterPath,
    }).catch(() => {});
  }

  let xpResult = null;

  const xpPromises: Promise<unknown>[] = [];

  if (finalStatus === "watched") {
    xpPromises.push(
      addXP(userId, "watch", "user_movie_entry", entry.id).then((r) => {
        if (r.awarded) xpResult = r;
      }),
    );
  }

  if (rating !== undefined && rating !== null) {
    xpPromises.push(
      addXP(userId, "rating", "user_movie_entry", entry.id).then((r) => {
        if (r.awarded) xpResult = r;
      }),
    );
  }

  if (xpPromises.length > 0) {
    Promise.all(xpPromises).catch(() => {});
  }

  return createdResponse(entry, xpResult ? { xp: xpResult } : undefined);
}
