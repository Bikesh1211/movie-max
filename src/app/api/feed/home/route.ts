import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { activityEvents, follows, users, movies } from "@/lib/db/schema";
import {
  successResponse,
  unauthorized,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, desc, inArray, sql } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const userId = await requireAuth();
  const { searchParams } = new URL(request.url);
  const limit = Math.min(Number(searchParams.get("limit")) || 20, 50);
  const offset = Math.max(Number(searchParams.get("offset")) || 0, 0);

  let where = sql`${activityEvents.type} = 'review'`;

  if (userId) {
    const followed = await db
      .select({ followingId: follows.followingId })
      .from(follows)
      .where(eq(follows.followerId, userId));
    const followedIds = followed.map((f) => f.followingId);
    if (followedIds.length > 0) {
      where = sql`${where} AND ${inArray(activityEvents.userId, followedIds)}`;
    }
  }

  const rows = await db
    .select({
      id: activityEvents.id,
      type: activityEvents.type,
      metadata: activityEvents.metadata,
      createdAt: activityEvents.createdAt,
      userId: activityEvents.userId,
      userName: users.username,
      userDisplayName: users.displayName,
      userAvatarUrl: users.avatarUrl,
    })
    .from(activityEvents)
    .innerJoin(users, eq(activityEvents.userId, users.id))
    .where(where)
    .orderBy(desc(activityEvents.createdAt))
    .limit(limit + 1)
    .offset(offset);

  const hasMore = rows.length > limit;
  const items = rows.slice(0, limit).map((r) => ({
    id: r.id,
    type: r.type,
    createdAt: r.createdAt,
    metadata: r.metadata || {},
    user: {
      id: r.userId,
      username: r.userName,
      displayName: r.userDisplayName,
      avatarUrl: r.userAvatarUrl,
    },
  }));

  return successResponse(items, { meta: { hasMore, offset: offset + limit } }, 30);
}
