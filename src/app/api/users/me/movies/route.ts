import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { reviews, watchlistItems, diaryEntries, movies } from "@/lib/db/schema";
import {
  successResponse,
  unauthorized,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, inArray } from "drizzle-orm";

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

interface TMDBDetail {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  genres: { id: number; name: string }[];
}

async function fetchMovieFromTMDB(movieId: number): Promise<TMDBDetail | null> {
  try {
    const url = `${TMDB_BASE}/movie/${movieId}?api_key=${API_KEY}&language=en-US`;
    const res = await fetch(url);
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

async function ensureMovieCached(movieId: number): Promise<void> {
  const existing = await db
    .select({ id: movies.id })
    .from(movies)
    .where(eq(movies.id, movieId))
    .limit(1);

  if (existing.length) return;

  const detail = await fetchMovieFromTMDB(movieId);
  if (!detail) return;

  await db
    .insert(movies)
    .values({
      id: detail.id,
      title: detail.title,
      overview: detail.overview,
      posterPath: detail.poster_path,
      backdropPath: detail.backdrop_path,
      releaseDate: detail.release_date,
      voteAverage: detail.vote_average,
      genres: detail.genres,
    })
    .onConflictDoNothing({ target: movies.id });
}

export async function GET(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { searchParams } = new URL(request.url);
  const genreId = searchParams.get("genre");

  const [reviewRows, watchlistRows, diaryRows] = await Promise.all([
    db
      .select({ movieId: reviews.movieId, rating: reviews.rating, createdAt: reviews.createdAt })
      .from(reviews)
      .where(eq(reviews.userId, userId)),
    db
      .select({ movieId: watchlistItems.movieId, createdAt: watchlistItems.createdAt })
      .from(watchlistItems)
      .where(eq(watchlistItems.userId, userId)),
    db
      .select({ movieId: diaryEntries.movieId, rating: diaryEntries.rating, watchedAt: diaryEntries.watchedAt })
      .from(diaryEntries)
      .where(eq(diaryEntries.userId, userId)),
  ]);

  const movieMap = new Map<number, {
    reviewed: boolean;
    myRating: number | null;
    inWatchlist: boolean;
    diaried: boolean;
    watchedAt: string | null;
    interactedAt: Date;
  }>();

  for (const r of reviewRows) {
    const existing = movieMap.get(r.movieId) || { reviewed: false, myRating: null, inWatchlist: false, diaried: false, watchedAt: null, interactedAt: new Date(0) };
    existing.reviewed = true;
    existing.myRating = existing.myRating ?? r.rating;
    if (r.createdAt > existing.interactedAt) existing.interactedAt = r.createdAt;
    movieMap.set(r.movieId, existing);
  }

  for (const w of watchlistRows) {
    const existing = movieMap.get(w.movieId) || { reviewed: false, myRating: null, inWatchlist: false, diaried: false, watchedAt: null, interactedAt: new Date(0) };
    existing.inWatchlist = true;
    if (w.createdAt > existing.interactedAt) existing.interactedAt = w.createdAt;
    movieMap.set(w.movieId, existing);
  }

  for (const d of diaryRows) {
    const existing = movieMap.get(d.movieId) || { reviewed: false, myRating: null, inWatchlist: false, diaried: false, watchedAt: null, interactedAt: new Date(0) };
    existing.diaried = true;
    existing.myRating = existing.myRating ?? d.rating;
    existing.watchedAt = existing.watchedAt ?? (d.watchedAt ? d.watchedAt.toISOString() : null);
    if (d.watchedAt > existing.interactedAt) existing.interactedAt = d.watchedAt;
    movieMap.set(d.movieId, existing);
  }

  const movieIds = Array.from(movieMap.keys());
  if (!movieIds.length) return successResponse([]);

  await Promise.all(movieIds.map(ensureMovieCached));

  const cachedMovies = await db
    .select()
    .from(movies)
    .where(inArray(movies.id, movieIds));

  const result = cachedMovies
    .filter((m) => {
      if (!genreId) return true;
      return m.genres?.some((g) => g.id === Number(genreId));
    })
    .map((m) => {
      const status = movieMap.get(m.id)!;
      return {
        movie: {
          id: m.id,
          title: m.title,
          posterPath: m.posterPath,
          backdropPath: m.backdropPath,
          releaseDate: m.releaseDate,
          voteAverage: m.voteAverage,
          genres: m.genres,
        },
        status: {
          reviewed: status.reviewed,
          myRating: status.myRating,
          inWatchlist: status.inWatchlist,
          diaried: status.diaried,
          watchedAt: status.watchedAt,
        },
        interactedAt: status.interactedAt.toISOString(),
      };
    })
    .sort((a, b) => new Date(b.interactedAt).getTime() - new Date(a.interactedAt).getTime());

  return successResponse(result);
}
