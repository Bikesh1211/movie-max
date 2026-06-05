import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { userPreferences } from "@/lib/db/schema";
import {
  successResponse,
  unauthorized,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, and } from "drizzle-orm";

export async function GET() {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const row = await db
    .select()
    .from(userPreferences)
    .where(
      and(
        eq(userPreferences.userId, userId),
        eq(userPreferences.key, "seen_movies"),
      ),
    )
    .limit(1)
    .then((r) => (r[0]?.value as { ids: number[] } | null) ?? null);

  return successResponse(row?.ids ?? []);
}

export async function PUT(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { movieIds } = (await request.json()) as { movieIds: number[] };
  if (!Array.isArray(movieIds) || movieIds.length === 0) {
    return successResponse([]);
  }

  const existing = await db
    .select()
    .from(userPreferences)
    .where(
      and(
        eq(userPreferences.userId, userId),
        eq(userPreferences.key, "seen_movies"),
      ),
    )
    .limit(1)
    .then((r) =>
      r[0] ? ((r[0].value as { ids: number[] }).ids ?? []) : [],
    );

  const merged = [...new Set([...existing, ...movieIds])];

  await db
    .insert(userPreferences)
    .values({ userId, key: "seen_movies", value: { ids: merged } })
    .onConflictDoUpdate({
      target: [userPreferences.userId, userPreferences.key],
      set: { value: { ids: merged } },
    });

  return successResponse(merged);
}
