import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { posts, users } from "@/lib/db/schema";
import {
  successResponse,
  badRequest,
  unauthorized,
  notFound,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, and } from "drizzle-orm";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const data = await db
    .select({
      id: posts.id,
      type: posts.type,
      videoUrl: posts.videoUrl,
      thumbnailUrl: posts.thumbnailUrl,
      title: posts.title,
      trailerKey: posts.trailerKey,
      trailerName: posts.trailerName,
      trailerSite: posts.trailerSite,
      caption: posts.caption,
      movieId: posts.movieId,
      likes: posts.likes,
      createdAt: posts.createdAt,
      updatedAt: posts.updatedAt,
      user: {
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        avatarUrl: users.avatarUrl,
      },
    })
    .from(posts)
    .innerJoin(users, eq(posts.userId, users.id))
    .where(eq(posts.id, id))
    .limit(1);

  if (!data.length) return notFound("Post not found");
  return successResponse(data[0]);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { id } = await params;
  const existing = await db
    .select()
    .from(posts)
    .where(and(eq(posts.id, id), eq(posts.userId, userId)))
    .limit(1);

  if (!existing.length) return notFound("Post not found or not yours");

  const body = await request.json();
  const allowed = ["caption", "title", "thumbnailUrl"];
  const update: Record<string, unknown> = {};

  for (const key of allowed) {
    if (body[key] !== undefined) update[key] = body[key];
  }

  if (!Object.keys(update).length) return badRequest("No valid fields to update");

  const updated = await db
    .update(posts)
    .set(update)
    .where(eq(posts.id, id))
    .returning();

  return successResponse(updated[0]);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { id } = await params;
  const existing = await db
    .select()
    .from(posts)
    .where(and(eq(posts.id, id), eq(posts.userId, userId)))
    .limit(1);

  if (!existing.length) return notFound("Post not found or not yours");

  await db.delete(posts).where(eq(posts.id, id));
  return successResponse({ deleted: true });
}
