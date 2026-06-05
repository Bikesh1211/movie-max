import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import {
  reviews,
  userMovieEntries,
  activityEvents,
  follows,
  users,
  movies,
} from "@/lib/db/schema";
import { successResponse } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, desc, inArray, sql, and, or, not, gte, count } from "drizzle-orm";

export async function GET(_request: NextRequest) {
  const userId = await requireAuth();
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const followed =
    userId
      ? await db
          .select({ followingId: follows.followingId })
          .from(follows)
          .where(eq(follows.followerId, userId))
          .then((r) => r.map((f) => f.followingId))
      : [];

  const [trendingReviews, popularRightNow, continueWatching, becauseYouWatched, trendingAmongFriends] =
    await Promise.all([
      getTrendingReviews(thirtyDaysAgo),
      getPopularRightNow(twentyFourHoursAgo),
      getContinueWatching(userId),
      getBecauseYouWatched(userId),
      getTrendingAmongFriends(followed),
    ]);

  return successResponse({
    trendingReviews,
    popularRightNow,
    continueWatching,
    becauseYouWatched,
    trendingAmongFriends,
  }, undefined, 120);
}

async function getTrendingReviews(since: Date) {
  const rows = await db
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
    .where(gte(reviews.createdAt, since))
    .orderBy(
      desc(
        sql`${reviews.likes}::float / (EXTRACT(EPOCH FROM (NOW() - ${reviews.createdAt})) / 86400.0 + 1)`,
      ),
    )
    .limit(6);

  return rows;
}

async function getPopularRightNow(since: Date) {
  const raw = await db
    .select({
      movieId: sql<number>`(activity_events.metadata->>'movieId')::int`,
      eventCount: count(),
    })
    .from(activityEvents)
    .where(
      and(
        gte(activityEvents.createdAt, since),
        sql`activity_events.metadata ? 'movieId'`,
      ),
    )
    .groupBy(sql`activity_events.metadata->>'movieId'`)
    .orderBy(desc(count()))
    .limit(5);

  const ids = raw.map((r) => r.movieId).filter(Boolean);
  if (ids.length === 0) return [];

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
  return ids
    .map((id) => {
      const movie = movieMap.get(id);
      const c = raw.find((r) => r.movieId === id)?.eventCount ?? 0;
      return movie ? { ...movie, eventCount: Number(c) } : null;
    })
    .filter(Boolean);
}

async function getContinueWatching(userId: string | null) {
  if (!userId) return [];

  const entries = await db
    .select({
      movieId: userMovieEntries.movieId,
      movieTitle: movies.title,
      moviePoster: movies.posterPath,
      movieReleaseDate: movies.releaseDate,
      diaryRating: userMovieEntries.rating,
      diaryWatchedAt: userMovieEntries.watchedAt,
    })
    .from(userMovieEntries)
    .innerJoin(movies, eq(userMovieEntries.movieId, movies.id))
    .where(
      and(
        eq(userMovieEntries.userId, userId),
        eq(userMovieEntries.status, "watching"),
      ),
    )
    .orderBy(desc(userMovieEntries.updatedAt))
    .limit(10);

  return entries;
}

async function getBecauseYouWatched(userId: string | null) {
  if (!userId) return [];

  const recent = await db
    .select({ genres: movies.genres })
    .from(userMovieEntries)
    .innerJoin(movies, eq(userMovieEntries.movieId, movies.id))
    .where(
      and(
        eq(userMovieEntries.userId, userId),
        eq(userMovieEntries.status, "watched"),
      ),
    )
    .orderBy(desc(userMovieEntries.watchedAt))
    .limit(3);

  const genreIds = [
    ...new Set(
      recent.flatMap((r) => {
        if (!r.genres || !Array.isArray(r.genres)) return [];
        return (r.genres as { id: number; name: string }[]).map((g) => g.id);
      }),
    ),
  ];

  if (genreIds.length === 0) return [];

  const watchedIds = await db
    .select({ movieId: userMovieEntries.movieId })
    .from(userMovieEntries)
    .where(eq(userMovieEntries.userId, userId))
    .then((r) => r.map((e) => e.movieId));

  const genreFilters = genreIds.map(
    (gid) =>
      sql`EXISTS (SELECT 1 FROM jsonb_array_elements(${movies.genres}) g WHERE (g->>'id')::int = ${gid})`,
  );

  const rows = await db
    .select({
      id: movies.id,
      title: movies.title,
      posterPath: movies.posterPath,
      releaseDate: movies.releaseDate,
      voteAverage: movies.voteAverage,
    })
    .from(movies)
    .where(
      and(
        or(...genreFilters),
        sql`${movies.genres} IS NOT NULL`,
        watchedIds.length > 0
          ? not(inArray(movies.id, watchedIds))
          : sql`1=1`,
      ),
    )
    .orderBy(desc(movies.voteAverage))
    .limit(6);

  return rows;
}

async function getTrendingAmongFriends(followedIds: string[]) {
  if (followedIds.length === 0) return [];

  const raw = await db
    .select({
      movieId: sql<number>`(activity_events.metadata->>'movieId')::int`,
      eventCount: count(),
    })
    .from(activityEvents)
    .where(
      and(
        inArray(activityEvents.userId, followedIds),
        sql`activity_events.metadata ? 'movieId'`,
      ),
    )
    .groupBy(sql`activity_events.metadata->>'movieId'`)
    .orderBy(desc(count()))
    .limit(6);

  const ids = raw.map((r) => r.movieId).filter(Boolean);
  if (ids.length === 0) return [];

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
  return ids.map((id) => movieMap.get(id)).filter(Boolean);
}
