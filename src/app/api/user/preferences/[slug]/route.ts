import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { userPreferences } from "@/lib/db/schema";
import {
  successResponse,
  unauthorized,
  badRequest,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, and } from "drizzle-orm";

function keyFromSlug(slug: string): string | null {
  const allowed = new Set(["favorite_genres", "content_filter"]);
  return allowed.has(slug) ? slug : null;
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { slug } = await params;
  const key = keyFromSlug(slug);
  if (!key) return badRequest("Invalid preference key");

  const row = await db
    .select()
    .from(userPreferences)
    .where(
      and(
        eq(userPreferences.userId, userId),
        eq(userPreferences.key, key),
      ),
    )
    .limit(1)
    .then((r) => r[0] || null);

  return successResponse(row ? row.value : null);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { slug } = await params;
  const key = keyFromSlug(slug);
  if (!key) return badRequest("Invalid preference key");

  const body = await request.json();

  await db
    .insert(userPreferences)
    .values({ userId, key, value: body.value })
    .onConflictDoUpdate({
      target: [userPreferences.userId, userPreferences.key],
      set: { value: body.value },
    });

  return successResponse(body.value);
}
