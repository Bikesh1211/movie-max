import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { users, reviews, watchlistItems, diaryEntries, follows } from "@/lib/db/schema";
import {
  successResponse,
  unauthorized,
  badRequest,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, count } from "drizzle-orm";
import { clerkClient } from "@clerk/nextjs/server";

async function getOrCreateUser(userId: string) {
  const existing = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (existing.length) return existing[0];

  let clerkUser: Record<string, unknown> | null = null;

  try {
    const client = await clerkClient();
    clerkUser = await client.users.getUser(userId) as unknown as Record<string, unknown>;
  } catch {
    // Clerk API unavailable — proceed with minimal data
  }

  const username = clerkUser?.username as string | undefined;
  const firstName = clerkUser?.firstName as string | undefined;
  const lastName = clerkUser?.lastName as string | undefined;
  const emailAddresses = clerkUser?.emailAddresses as Array<{ emailAddress: string }> | undefined;
  const imageUrl = clerkUser?.imageUrl as string | undefined;
  const unsafeMetadata = clerkUser?.unsafeMetadata as { bio?: string } | undefined;

  const [created] = await db
    .insert(users)
    .values({
      id: userId,
      clerkId: userId,
      username: username || `user_${userId.slice(-6)}`,
      displayName:
        firstName
          ? [firstName, lastName].filter(Boolean).join(" ") || "User"
          : "User",
      email: emailAddresses?.[0]?.emailAddress || "",
      avatarUrl: imageUrl || null,
      bio: unsafeMetadata?.bio || null,
    })
    .returning();

  return created;
}

export async function GET() {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const user = await getOrCreateUser(userId);

  const [reviewsCount, watchlistCount, diaryCount, followersCount, followingCount] =
    await Promise.all([
      db.select({ value: count() }).from(reviews).where(eq(reviews.userId, userId)).then((r) => r[0]?.value ?? 0),
      db.select({ value: count() }).from(watchlistItems).where(eq(watchlistItems.userId, userId)).then((r) => r[0]?.value ?? 0),
      db.select({ value: count() }).from(diaryEntries).where(eq(diaryEntries.userId, userId)).then((r) => r[0]?.value ?? 0),
      db.select({ value: count() }).from(follows).where(eq(follows.followingId, userId)).then((r) => r[0]?.value ?? 0),
      db.select({ value: count() }).from(follows).where(eq(follows.followerId, userId)).then((r) => r[0]?.value ?? 0),
    ]);

  return successResponse({
    ...user,
    stats: { reviewsCount, watchlistCount, diaryCount, followersCount, followingCount },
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
