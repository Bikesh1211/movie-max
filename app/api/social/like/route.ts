import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { likes, reviews, posts, users } from "@/lib/db/schema";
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

export async function POST(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const body = await request.json();
  const { targetType: rawType, targetId } = body as { targetType: string; targetId: string };

  if (!rawType || !targetId) return badRequest("targetType and targetId are required");
  if (rawType !== "review" && rawType !== "comment" && rawType !== "post")
    return badRequest("targetType must be 'review', 'comment', or 'post'");
  const targetType: "review" | "comment" | "post" = rawType;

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
  if (rawType !== "review" && rawType !== "comment" && rawType !== "post")
    return badRequest("targetType must be 'review', 'comment', or 'post'");
  const targetType: "review" | "comment" | "post" = rawType;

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
  }

  return successResponse({ liked: false });
}
