import { db } from "@/lib/db";
import { follows, users } from "@/lib/db/schema";
import { successResponse, unauthorized } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, sql, desc } from "drizzle-orm";

export async function GET() {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const followers = await db
    .select({
      id: users.id,
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
      bio: users.bio,
      isCreator: users.isCreator,
      isMutual: sql<boolean>`EXISTS (
        SELECT 1 FROM ${follows} f2
        WHERE f2.follower_id = ${users.id} AND f2.following_id = ${userId}
      )`,
    })
    .from(follows)
    .innerJoin(users, eq(follows.followerId, users.id))
    .where(eq(follows.followingId, userId))
    .orderBy(desc(follows.createdAt));

  return successResponse(followers);
}
