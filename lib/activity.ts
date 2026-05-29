import { db } from "@/lib/db";
import {
  activityEvents,
  follows,
  users,
} from "@/lib/db/schema";
import { eq, desc, inArray, sql } from "drizzle-orm";

export type ActivityType =
  | "review"
  | "watchlist_add"
  | "rating"
  | "post"
  | "follow"
  | "like_review"
  | "like_post"
  | "comment"
  | "message"
  | "battle";

export async function logActivity(
  userId: string,
  type: ActivityType,
  metadata?: Record<string, unknown>,
) {
  await db.insert(activityEvents).values({
    userId,
    type,
    metadata: metadata || {},
  });
}

export interface FeedItem {
  id: string;
  type: string;
  createdAt: Date;
  user: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string | null;
  };
  metadata: Record<string, unknown>;
}

export async function getHomeFeed(
  currentUserId?: string,
  limit = 20,
  offset = 0,
): Promise<{ items: FeedItem[]; hasMore: boolean }> {
  let userIds: string[] = [];

  if (currentUserId) {
    const followed = await db
      .select({ followingId: follows.followingId })
      .from(follows)
      .where(eq(follows.followerId, currentUserId));
    userIds = followed.map((f) => f.followingId);
  }

  const where =
    userIds.length > 0
      ? inArray(activityEvents.userId, userIds)
      : sql`1=1`;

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
    metadata: (r.metadata || {}) as Record<string, unknown>,
    user: {
      id: r.userId,
      username: r.userName,
      displayName: r.userDisplayName,
      avatarUrl: r.userAvatarUrl,
    },
  }));

  return { items, hasMore };
}
