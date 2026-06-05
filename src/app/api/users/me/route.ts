import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { users, reviews, follows, userMovieEntries, favoriteMovies as favMovies, favoritePeople, userPreferences, movies } from "@/lib/db/schema";
import {
  successResponse,
  unauthorized,
  badRequest,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, count, and, desc, sql } from "drizzle-orm";
import { getOrCreateUser } from "@/lib/user";
import { cacheGet, cacheSet } from "@/lib/cache";

export async function GET() {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const cacheKey = `users:me:${userId}`;
  const cached = cacheGet<unknown>(cacheKey);
  if (cached) return successResponse(cached, undefined, 30);

  const user = await getOrCreateUser(userId);

  const [
    reviewsCount,
    moviesCount,
    watchedCount,
    watchingCount,
    planToWatchCount,
    followersCount,
    followingCount,
    favMoviesList,
    favPeopleList,
    recentlyWatched,
    prefsRow,
    tasteRows,
  ] = await Promise.all([
    db.select({ value: count() }).from(reviews).where(eq(reviews.userId, userId)).then((r) => r[0]?.value ?? 0),
    db.select({ value: count() }).from(userMovieEntries).where(eq(userMovieEntries.userId, userId)).then((r) => r[0]?.value ?? 0),
    db.select({ value: count() }).from(userMovieEntries).where(and(eq(userMovieEntries.userId, userId), eq(userMovieEntries.status, "watched"))).then((r) => r[0]?.value ?? 0),
    db.select({ value: count() }).from(userMovieEntries).where(and(eq(userMovieEntries.userId, userId), eq(userMovieEntries.status, "watching"))).then((r) => r[0]?.value ?? 0),
    db.select({ value: count() }).from(userMovieEntries).where(and(eq(userMovieEntries.userId, userId), eq(userMovieEntries.status, "plan_to_watch"))).then((r) => r[0]?.value ?? 0),
    db.select({ value: count() }).from(follows).where(eq(follows.followingId, userId)).then((r) => r[0]?.value ?? 0),
    db.select({ value: count() }).from(follows).where(eq(follows.followerId, userId)).then((r) => r[0]?.value ?? 0),
    db.select({
      movie: {
        id: movies.id,
        title: movies.title,
        posterPath: movies.posterPath,
        releaseDate: movies.releaseDate,
        voteAverage: movies.voteAverage,
      },
      order: favMovies.order,
    }).from(favMovies)
      .innerJoin(movies, eq(favMovies.movieId, movies.id))
      .where(eq(favMovies.userId, userId))
      .orderBy(desc(favMovies.order)),
    db.select().from(favoritePeople).where(eq(favoritePeople.userId, userId)).orderBy(desc(favoritePeople.order)),
    db.select({
      id: userMovieEntries.id,
      watchedAt: userMovieEntries.watchedAt,
      movie: {
        id: movies.id,
        title: movies.title,
        posterPath: movies.posterPath,
      },
    }).from(userMovieEntries)
      .innerJoin(movies, eq(userMovieEntries.movieId, movies.id))
      .where(and(eq(userMovieEntries.userId, userId), eq(userMovieEntries.status, "watched")))
      .orderBy(desc(userMovieEntries.watchedAt))
      .limit(10),
    db.select({ value: userPreferences.value }).from(userPreferences)
      .where(and(eq(userPreferences.userId, userId), eq(userPreferences.key, "favorite_genres")))
      .limit(1)
      .then((r) => {
        const raw = r[0]?.value;
        if (Array.isArray(raw)) {
          return raw.map((g: unknown) =>
            typeof g === "string" ? g : (g as { name: string }).name,
          );
        }
        return [];
      }),
    db.select({ genres: movies.genres }).from(userMovieEntries)
      .innerJoin(movies, eq(userMovieEntries.movieId, movies.id))
      .where(and(eq(userMovieEntries.userId, userId), eq(userMovieEntries.status, "watched")))
      .limit(50),
  ]);

  const genreCounts = new Map<string, number>();
  for (const row of tasteRows) {
    if (row.genres && Array.isArray(row.genres)) {
      for (const g of row.genres as { id: number; name: string }[]) {
        genreCounts.set(g.name, (genreCounts.get(g.name) || 0) + 1);
      }
    }
  }
  const sortedGenres = [...genreCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n]) => n);

  const result = {
    ...user,
    stats: { reviewsCount, moviesCount, watchedCount, watchingCount, planToWatchCount, followersCount, followingCount },
    favoriteMovies: favMoviesList,
    favoritePeople: favPeopleList,
    recentlyWatched,
    favoriteGenres: prefsRow,
    tasteSummary: sortedGenres.length > 0 ? sortedGenres.join(", ") : null,
  };

  cacheSet(cacheKey, result, 30_000);

  return successResponse(result, undefined, 30);
}

export async function PATCH(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  await getOrCreateUser(userId);

  const body = await request.json();
  const updates: Record<string, unknown> = {};

  if (body.displayName) updates.displayName = body.displayName;
  if (body.bio !== undefined) updates.bio = body.bio;
  if (body.avatarUrl) updates.avatarUrl = body.avatarUrl;
  if (body.bannerUrl) updates.bannerUrl = body.bannerUrl;

  if (body.username) {
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.username, body.username))
      .limit(1);

    if (existing.length && existing[0].id !== userId) {
      return badRequest("Username already taken");
    }
    updates.username = body.username;
  }

  const updated = await db
    .update(users)
    .set(updates)
    .where(eq(users.id, userId))
    .returning({
      id: users.id,
      username: users.username,
      displayName: users.displayName,
      bio: users.bio,
      avatarUrl: users.avatarUrl,
      bannerUrl: users.bannerUrl,
      isCreator: users.isCreator,
      email: users.email,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    });

  return successResponse(updated[0]);
}
