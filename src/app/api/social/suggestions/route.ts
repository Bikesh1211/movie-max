import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { users, follows } from "@/lib/db/schema";
import { successResponse, unauthorized } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, sql, desc, and, not } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query");

  let conditions = sql`1=1`;

  if (query) {
    const q = `%${query}%`;
    conditions = sql`(${users.displayName} ILIKE ${q} OR ${users.username} ILIKE ${q})`;
  }

  const suggestions = await db
    .select({
      id: users.id,
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
      bio: users.bio,
      isCreator: users.isCreator,
      followerCount: sql<number>`(
        SELECT COUNT(*)::int FROM ${follows}
        WHERE ${follows.followingId} = ${users.id}
      )`,
      alreadyFollowing: sql<boolean>`EXISTS (
        SELECT 1 FROM ${follows} f2
        WHERE ${follows.followerId} = ${userId} AND ${follows.followingId} = ${users.id}
      )`,
    })
    .from(users)
    .where(
      and(
        not(eq(users.id, userId)),
        conditions,
      ),
    )
    .orderBy(desc(sql`(
      SELECT COUNT(*)::int FROM ${follows}
      WHERE ${follows.followingId} = ${users.id}
    )`))
    .limit(50);

  return successResponse(suggestions);
}
