import { db } from "@/lib/db";
import { follows, users } from "@/lib/db/schema";
import { successResponse, unauthorized } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const following = await db
    .select({
      id: users.id,
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
      bio: users.bio,
      isCreator: users.isCreator,
    })
    .from(follows)
    .innerJoin(users, eq(follows.followingId, users.id))
    .where(eq(follows.followerId, userId))
    .orderBy(desc(follows.createdAt));

  return successResponse(following);
}
