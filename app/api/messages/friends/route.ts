import { db } from "@/lib/db";
import { users, follows } from "@/lib/db/schema";
import { successResponse, unauthorized } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq } from "drizzle-orm";

export async function GET() {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const followed = await db
    .select({
      id: users.id,
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
    })
    .from(follows)
    .innerJoin(users, eq(follows.followingId, users.id))
    .where(eq(follows.followerId, userId))
    .orderBy(users.displayName);

  return successResponse(followed);
}
