import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { reviews } from "@/lib/db/schema";
import {
  successResponse,
  errorResponse,
  notFound,
  unauthorized,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq } from "drizzle-orm";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const data = await db
    .select()
    .from(reviews)
    .where(eq(reviews.id, id))
    .limit(1);

  if (!data.length) return notFound("Review not found");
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
    .from(reviews)
    .where(eq(reviews.id, id))
    .limit(1);

  if (!existing.length) return notFound("Review not found");
  if (existing[0].userId !== userId) return errorResponse("Forbidden", 403);

  const body = await request.json();
  const update: Record<string, unknown> = {};
  if (body.content) update.content = body.content;
  if (body.rating) update.rating = body.rating;

  const updated = await db
    .update(reviews)
    .set(update)
    .where(eq(reviews.id, id))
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
    .from(reviews)
    .where(eq(reviews.id, id))
    .limit(1);

  if (!existing.length) return notFound("Review not found");
  if (existing[0].userId !== userId) return errorResponse("Forbidden", 403);

  await db.delete(reviews).where(eq(reviews.id, id));
  return successResponse({ deleted: true });
}
