import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { comments, users } from "@/lib/db/schema";
import {
  successResponse,
  createdResponse,
  badRequest,
  unauthorized,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, desc, sql } from "drizzle-orm";
import { logActivity } from "@/lib/activity";
import { addXP } from "@/lib/xp";

const VALID_TARGETS = ["review", "post", "matchup", "reel"] as const;

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const targetType = searchParams.get("targetType");
  const targetId = searchParams.get("targetId");
  const limit = Math.min(Number(searchParams.get("limit")) || 20, 50);
  const offset = Math.max(Number(searchParams.get("offset")) || 0, 0);

  if (!targetType || !targetId) {
    return badRequest("targetType and targetId are required");
  }
  if (!VALID_TARGETS.includes(targetType as typeof VALID_TARGETS[number])) {
    return badRequest("targetType must be 'review', 'post', 'matchup', or 'reel'");
  }

  const data = await db
    .select({
      id: comments.id,
      content: comments.content,
      parentId: comments.parentId,
      targetType: comments.targetType,
      targetId: comments.targetId,
      createdAt: comments.createdAt,
      user: {
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        avatarUrl: users.avatarUrl,
      },
    })
    .from(comments)
    .innerJoin(users, eq(comments.userId, users.id))
    .where(
      sql`${comments.targetType} = ${targetType} AND ${comments.targetId} = ${targetId}`,
    )
    .orderBy(desc(comments.createdAt))
    .limit(limit)
    .offset(offset);

  return successResponse(data);
}

export async function POST(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const body = await request.json();
  const { targetType, targetId, content, parentId } = body;

  if (!targetType || !targetId || !content) {
    return badRequest("targetType, targetId, and content are required");
  }
  if (!VALID_TARGETS.includes(targetType)) {
    return badRequest("targetType must be 'review', 'post', 'matchup', or 'reel'");
  }

  const comment = await db
    .insert(comments)
    .values({
      userId,
      targetType,
      targetId,
      content,
      parentId: parentId || null,
    })
    .returning();

  logActivity(userId, "comment", {
    commentId: comment[0].id,
    targetType,
    targetId,
    commentPreview: content.slice(0, 200),
  });

  const xpResult = await addXP(userId, "comment", "comment", comment[0].id);

  return createdResponse(comment[0], xpResult.awarded ? { xp: xpResult } : undefined);
}
