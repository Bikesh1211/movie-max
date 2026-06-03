import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { entityFollows } from "@/lib/db/schema";
import {
  successResponse,
  unauthorized,
  badRequest,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, and } from "drizzle-orm";
import { isFollowing, getEntityFollowers } from "@/lib/discovery/queries";

export async function POST(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const body = await request.json();
  const { entityType, entityId } = body;

  if (!entityType || !entityId) {
    return badRequest("entityType and entityId are required");
  }

  const validTypes = ["universe", "collection", "company", "person", "genre"];
  if (!validTypes.includes(entityType)) {
    return badRequest("Invalid entityType");
  }

  const existing = await isFollowing(userId, entityType, String(entityId));
  if (existing) {
    return successResponse({ following: true });
  }

  await db.insert(entityFollows).values({
    userId,
    entityType: entityType as never,
    entityId: String(entityId),
  });

  const followerCount = await getEntityFollowers(entityType, String(entityId));
  return successResponse({ following: true, followerCount });
}

export async function DELETE(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { searchParams } = new URL(request.url);
  const entityType = searchParams.get("entityType");
  const entityId = searchParams.get("entityId");

  if (!entityType || !entityId) {
    return badRequest("entityType and entityId are required");
  }

  await db
    .delete(entityFollows)
    .where(
      and(
        eq(entityFollows.userId, userId),
        eq(entityFollows.entityType, entityType as never),
        eq(entityFollows.entityId, entityId),
      ),
    );

  const followerCount = await getEntityFollowers(entityType, entityId);
  return successResponse({ following: false, followerCount });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const entityType = searchParams.get("entityType");
  const entityId = searchParams.get("entityId");

  if (entityType && entityId) {
    const followerCount = await getEntityFollowers(entityType, entityId);
    return successResponse({ followerCount });
  }

  return badRequest("entityType and entityId are required");
}
