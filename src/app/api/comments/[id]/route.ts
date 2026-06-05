import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { comments } from "@/lib/db/schema";
import { successResponse, unauthorized, notFound } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, and } from "drizzle-orm";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { id } = await params;
  const existing = await db
    .select()
    .from(comments)
    .where(and(eq(comments.id, id), eq(comments.userId, userId)))
    .limit(1);

  if (!existing.length) return notFound("Comment not found or not yours");

  await db.delete(comments).where(eq(comments.id, id));
  return successResponse({ deleted: true });
}
