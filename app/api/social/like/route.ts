import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { likes, notifications, reviews } from "@/lib/db/schema";
import {
  successResponse,
  createdResponse,
  badRequest,
  unauthorized,
  conflict,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, and, sql } from "drizzle-orm";

export async function POST(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const body = await request.json();
  const { targetType: rawType, targetId } = body as { targetType: string; targetId: string };

  if (!rawType || !targetId) return badRequest("targetType and targetId are required");
  if (rawType !== "review" && rawType !== "comment")
    return badRequest("targetType must be 'review' or 'comment'");
  const targetType: "review" | "comment" = rawType;

  const existing = await db
    .select()
    .from(likes)
    .where(
      and(
        eq(likes.userId, userId),
        eq(likes.targetType, targetType),
        eq(likes.targetId, targetId),
      ),
    )
    .limit(1);

  if (existing.length) return conflict("Already liked");

  await db.insert(likes).values({ userId, targetType, targetId });

  if (targetType === "review") {
    await db
      .update(reviews)
      .set({ likes: sql`${reviews.likes} + 1` })
      .where(eq(reviews.id, targetId));
  }

  return createdResponse({ liked: true });
}

export async function DELETE(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { searchParams } = new URL(request.url);
  const rawType = searchParams.get("targetType");
  const targetId = searchParams.get("targetId");

  if (!rawType || !targetId) return badRequest("targetType and targetId are required");
  if (rawType !== "review" && rawType !== "comment")
    return badRequest("targetType must be 'review' or 'comment'");
  const targetType: "review" | "comment" = rawType;

  await db
    .delete(likes)
    .where(
      and(
        eq(likes.userId, userId),
        eq(likes.targetType, targetType),
        eq(likes.targetId, targetId),
      ),
    );

  if (targetType === "review") {
    await db
      .update(reviews)
      .set({ likes: sql`GREATEST(${reviews.likes} - 1, 0)` })
      .where(eq(reviews.id, targetId));
  }

  return successResponse({ liked: false });
}
