import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { likes, reviews, posts, battleMatchups, comments, battles } from "@/lib/db/schema";
import {
  successResponse,
  createdResponse,
  badRequest,
  unauthorized,
  conflict,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, and, sql } from "drizzle-orm";
import { logActivity } from "@/lib/activity";
import { addXP } from "@/lib/xp";

export async function POST(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const body = await request.json();
  const { targetType: rawType, targetId } = body as { targetType: string; targetId: string };

  if (!rawType || !targetId) return badRequest("targetType and targetId are required");
  if (rawType !== "review" && rawType !== "comment" && rawType !== "post" && rawType !== "matchup" && rawType !== "reel")
    return badRequest("targetType must be 'review', 'comment', 'post', 'matchup', or 'reel'");
  const targetType: "review" | "comment" | "post" | "matchup" | "reel" = rawType;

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

    const review = await db
      .select({ content: reviews.content, movieId: reviews.movieId })
      .from(reviews)
      .where(eq(reviews.id, targetId))
      .limit(1)
      .then((r) => r[0]);

    logActivity(userId, "like_review", {
      reviewId: targetId,
      reviewPreview: review?.content?.slice(0, 200) || null,
      movieId: review?.movieId || null,
    });
  } else if (targetType === "post") {
    await db
      .update(posts)
      .set({ likes: sql`${posts.likes} + 1` })
      .where(eq(posts.id, targetId));

    const post = await db
      .select({ title: posts.title })
      .from(posts)
      .where(eq(posts.id, targetId))
      .limit(1)
      .then((r) => r[0]);

    logActivity(userId, "like_post", {
      postId: targetId,
      postTitle: post?.title || null,
    });
  } else if (targetType === "matchup") {
    await db
      .update(battleMatchups)
      .set({ likes: sql`${battleMatchups.likes} + 1` })
      .where(eq(battleMatchups.id, targetId));
  }

  let ownerId: string | undefined;
  if (targetType === "review") {
    const r = await db
      .select({ userId: reviews.userId })
      .from(reviews)
      .where(eq(reviews.id, targetId))
      .limit(1)
      .then((r) => r[0]);
    ownerId = r?.userId;
  } else if (targetType === "comment") {
    const r = await db
      .select({ userId: comments.userId })
      .from(comments)
      .where(eq(comments.id, targetId))
      .limit(1)
      .then((r) => r[0]);
    ownerId = r?.userId;
  } else if (targetType === "post") {
    const r = await db
      .select({ userId: posts.userId })
      .from(posts)
      .where(eq(posts.id, targetId))
      .limit(1)
      .then((r) => r[0]);
    ownerId = r?.userId;
  } else if (targetType === "matchup") {
    const r = await db
      .select({ battleId: battleMatchups.battleId })
      .from(battleMatchups)
      .where(eq(battleMatchups.id, targetId))
      .limit(1)
      .then((r) => r[0]);
    if (r) {
      const b = await db
        .select({ userId: battles.userId })
        .from(battles)
        .where(eq(battles.id, r.battleId))
        .limit(1)
        .then((r) => r[0]);
      ownerId = b?.userId;
    }
  }

  let xpResult = null;
  if (ownerId && ownerId !== userId) {
    xpResult = await addXP(ownerId, "like_received", targetType, targetId);
  }

  return createdResponse({ liked: true }, xpResult?.awarded ? { xp: xpResult } : undefined);
}

export async function DELETE(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { searchParams } = new URL(request.url);
  const rawType = searchParams.get("targetType");
  const targetId = searchParams.get("targetId");

  if (!rawType || !targetId) return badRequest("targetType and targetId are required");
  if (rawType !== "review" && rawType !== "comment" && rawType !== "post" && rawType !== "matchup" && rawType !== "reel")
    return badRequest("targetType must be 'review', 'comment', 'post', 'matchup', or 'reel'");
  const targetType: "review" | "comment" | "post" | "matchup" | "reel" = rawType;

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
  } else if (targetType === "post") {
    await db
      .update(posts)
      .set({ likes: sql`GREATEST(${posts.likes} - 1, 0)` })
      .where(eq(posts.id, targetId));
  } else if (targetType === "matchup") {
    await db
      .update(battleMatchups)
      .set({ likes: sql`GREATEST(${battleMatchups.likes} - 1, 0)` })
      .where(eq(battleMatchups.id, targetId));
  }

  return successResponse({ liked: false });
}
