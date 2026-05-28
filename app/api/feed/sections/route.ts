import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import {
  reviews,
  diaryEntries,
  activityEvents,
  follows,
  users,
  movies,
} from "@/lib/db/schema";
import { successResponse } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, desc, inArray, sql, and, gte, count } from "drizzle-orm";

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

export async function GET(_request: NextRequest) {
  const userId = await requireAuth();
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const trendingReviews = await db
    .select({
      id: reviews.id,
      content: reviews.content,
      rating: reviews.rating,
      likes: reviews.likes,
      createdAt: reviews.createdAt,
      userId: users.id,
      userName: users.username,
      userDisplayName: users.displayName,
      userAvatarUrl: users.avatarUrl,
      movieId: movies.id,
      movieTitle: movies.title,
      moviePoster: movies.posterPath,
      movieBackdrop: movies.backdropPath,
    })
    .from(reviews)
    .innerJoin(users, eq(reviews.userId, users.id))
    .innerJoin(movies, eq(reviews.movieId, movies.id))
    .where(gte(reviews.createdAt, thirtyDaysAgo))
    .orderBy(
      desc(
        sql`${reviews.likes}::float / (EXTRACT(EPOCH FROM (NOW() - ${reviews.createdAt})) / 86400.0 + 1)`,
      ),
    )
    .limit(6);

  let popularRightNow: unknown[] = [];
  if (API_KEY) {
    const raw = await db
      .select({
        movieId: sql<number>`(activity_events.metadata->>'movieId')::int`,
        eventCount: count(),
      })
      .from(activityEvents)
      .where(
        and(
          gte(activityEvents.createdAt, twentyFourHoursAgo),
          sql`activity_events.metadata->>'movieId' IS NOT NULL`,
        ),
      )
      .groupBy(sql`activity_events.metadata->>'movieId'`)
      .orderBy(desc(count()))
      .limit(5);

    const ids = raw.map((r) => r.movieId).filter(Boolean);
    if (ids.length > 0) {
      const movieRows = await db
        .select({
          id: movies.id,
          title: movies.title,
          posterPath: movies.posterPath,
          backdropPath: movies.backdropPath,
          releaseDate: movies.releaseDate,
          voteAverage: movies.voteAverage,
        })
        .from(movies)
        .where(inArray(movies.id, ids));

      const movieMap = new Map(movieRows.map((m) => [m.id, m]));
      popularRightNow = ids.map((id) => {
        const movie = movieMap.get(id);
        const count = raw.find((r) => r.movieId === id)?.eventCount ?? 0;
        return movie ? { ...movie, eventCount: Number(count) } : null;
      }).filter(Boolean);
    }
  }

  let continueWatching: unknown[] = [];
  if (userId) {
    const entries = await db
      .select({
        movieId: diaryEntries.movieId,
        movieTitle: movies.title,
        moviePoster: movies.posterPath,
        movieReleaseDate: movies.releaseDate,
        diaryRating: diaryEntries.rating,
        diaryWatchedAt: diaryEntries.watchedAt,
      })
      .from(diaryEntries)
      .innerJoin(movies, eq(diaryEntries.movieId, movies.id))
      .where(eq(diaryEntries.userId, userId))
      .orderBy(desc(diaryEntries.watchedAt))
      .limit(10);

    const diaryMovieIds = entries.map((e) => e.movieId);
    let reviewedIds: number[] = [];
    if (diaryMovieIds.length > 0) {
      const reviewed = await db
        .select({ movieId: reviews.movieId })
        .from(reviews)
        .where(
          and(
            eq(reviews.userId, userId),
            inArray(reviews.movieId, diaryMovieIds),
          ),
        );
      reviewedIds = reviewed.map((r) => r.movieId);
    }

    continueWatching = entries
      .filter((e) => !reviewedIds.includes(e.movieId))
      .slice(0, 6);
  }

  let becauseYouWatched: unknown[] = [];
  if (userId && API_KEY) {
    const recent = await db
      .select({ movieId: diaryEntries.movieId })
      .from(diaryEntries)
      .where(eq(diaryEntries.userId, userId))
      .orderBy(desc(diaryEntries.watchedAt))
      .limit(1);

    if (recent[0]?.movieId) {
      try {
        const res = await fetch(
          `${TMDB_BASE}/movie/${recent[0].movieId}/recommendations?api_key=${API_KEY}&language=en-US&page=1`,
          { next: { revalidate: 3600 } },
        );
        if (res.ok) {
          const data = await res.json();
          becauseYouWatched = (data.results || []).slice(0, 6).map((m: unknown) => {
            const mm = m as Record<string, unknown>;
            return {
              id: mm.id,
              title: mm.title,
              posterPath: mm.poster_path,
              releaseDate: mm.release_date,
              voteAverage: mm.vote_average,
            };
          });
        }
      } catch {
        /* ignore */
      }
    }
  }

  let trendingAmongFriends: unknown[] = [];
  if (userId) {
    const followed = await db
      .select({ followingId: follows.followingId })
      .from(follows)
      .where(eq(follows.followerId, userId));
    const followedIds = followed.map((f) => f.followingId);

    if (followedIds.length > 0) {
      const raw = await db
        .select({
          movieId: sql<number>`(activity_events.metadata->>'movieId')::int`,
          eventCount: count(),
        })
        .from(activityEvents)
        .where(
          and(
            inArray(activityEvents.userId, followedIds),
            sql`activity_events.metadata->>'movieId' IS NOT NULL`,
          ),
        )
        .groupBy(sql`activity_events.metadata->>'movieId'`)
        .orderBy(desc(count()))
        .limit(6);

      const ids = raw.map((r) => r.movieId).filter(Boolean);
      if (ids.length > 0) {
        const movieRows = await db
          .select({
            id: movies.id,
            title: movies.title,
            posterPath: movies.posterPath,
            releaseDate: movies.releaseDate,
            voteAverage: movies.voteAverage,
          })
          .from(movies)
          .where(inArray(movies.id, ids));

        const movieMap = new Map(movieRows.map((m) => [m.id, m]));
        trendingAmongFriends = ids
          .map((id) => movieMap.get(id))
          .filter(Boolean);
      }
    }
  }

  return successResponse({
    trendingReviews,
    popularRightNow,
    continueWatching,
    becauseYouWatched,
    trendingAmongFriends,
  });
}
