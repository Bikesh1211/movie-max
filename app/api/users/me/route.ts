import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import {
  successResponse,
  unauthorized,
  badRequest,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq } from "drizzle-orm";

export async function GET() {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const user = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user.length) return unauthorized();

  const { clerkId, ...profile } = user[0];
  return successResponse(profile);
}

export async function PATCH(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const body = await request.json();
  const updates: Record<string, unknown> = {};

  if (body.displayName) updates.displayName = body.displayName;
  if (body.bio !== undefined) updates.bio = body.bio;
  if (body.avatarUrl) updates.avatarUrl = body.avatarUrl;
  if (body.bannerUrl) updates.bannerUrl = body.bannerUrl;

  if (body.username) {
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.username, body.username))
      .limit(1);

    if (existing.length && existing[0].id !== userId) {
      return badRequest("Username already taken");
    }
    updates.username = body.username;
  }

  const updated = await db
    .update(users)
    .set(updates)
    .where(eq(users.id, userId))
    .returning();

  const { clerkId, ...profile } = updated[0];
  return successResponse(profile);
}
