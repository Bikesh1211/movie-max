import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { users, reviews, watchlistItems, diaryEntries, follows, userMovieEntries } from "@/lib/db/schema";
import {
  successResponse,
  unauthorized,
  badRequest,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, count, and, sql } from "drizzle-orm";
import { getOrCreateUser } from "@/lib/user";

export async function GET() {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const user = await getOrCreateUser(userId);

  const [
    reviewsCount,
    moviesCount,
    watchedCount,
    watchingCount,
    planToWatchCount,
    followersCount,
    followingCount,
  ] = await Promise.all([
    db.select({ value: count() }).from(reviews).where(eq(reviews.userId, userId)).then((r) => r[0]?.value ?? 0),
    db.select({ value: count() }).from(userMovieEntries).where(eq(userMovieEntries.userId, userId)).then((r) => r[0]?.value ?? 0),
    db.select({ value: count() }).from(userMovieEntries).where(and(eq(userMovieEntries.userId, userId), eq(userMovieEntries.status, "watched"))).then((r) => r[0]?.value ?? 0),
    db.select({ value: count() }).from(userMovieEntries).where(and(eq(userMovieEntries.userId, userId), eq(userMovieEntries.status, "watching"))).then((r) => r[0]?.value ?? 0),
    db.select({ value: count() }).from(userMovieEntries).where(and(eq(userMovieEntries.userId, userId), eq(userMovieEntries.status, "plan_to_watch"))).then((r) => r[0]?.value ?? 0),
    db.select({ value: count() }).from(follows).where(eq(follows.followingId, userId)).then((r) => r[0]?.value ?? 0),
    db.select({ value: count() }).from(follows).where(eq(follows.followerId, userId)).then((r) => r[0]?.value ?? 0),
  ]);

  return successResponse({
    ...user,
    stats: {
      reviewsCount,
      moviesCount,
      watchedCount,
      watchingCount,
      planToWatchCount,
      followersCount,
      followingCount,
    },
  });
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
