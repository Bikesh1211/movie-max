import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { follows, users, notifications } from "@/lib/db/schema";
import {
  successResponse,
  createdResponse,
  badRequest,
  unauthorized,
  conflict,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, and } from "drizzle-orm";
import { logActivity } from "@/lib/activity";

export async function POST(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const body = await request.json();
  const { followingId } = body;

  if (!followingId) return badRequest("followingId is required");
  if (followingId === userId) return badRequest("Cannot follow yourself");

  const existing = await db
    .select()
    .from(follows)
    .where(
      and(eq(follows.followerId, userId), eq(follows.followingId, followingId)),
    )
    .limit(1);

  if (existing.length) return conflict("Already following this user");

  await db.insert(follows).values({
    followerId: userId,
    followingId,
  });

  const followedUser = await db
    .select({ username: users.username, displayName: users.displayName })
    .from(users)
    .where(eq(users.id, followingId))
    .limit(1)
    .then((r) => r[0]);

  logActivity(userId, "follow", {
    targetUserId: followingId,
    targetUsername: followedUser?.username || null,
    targetDisplayName: followedUser?.displayName || null,
  });

  await db.insert(notifications).values({
    userId: followingId,
    senderId: userId,
    type: "follow",
    title: "New follower",
    message: "started following you",
    link: `/profile`,
  });

  return createdResponse({ following: true });
}

export async function DELETE(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { searchParams } = new URL(request.url);
  const followingId = searchParams.get("followingId");

  if (!followingId) return badRequest("followingId is required");

  await db
    .delete(follows)
    .where(
      and(eq(follows.followerId, userId), eq(follows.followingId, followingId)),
    );

  return successResponse({ following: false });
}
