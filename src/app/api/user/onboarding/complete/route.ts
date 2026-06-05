import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { users, userPreferences } from "@/lib/db/schema";
import { successResponse, unauthorized, badRequest } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, and } from "drizzle-orm";

export async function PATCH(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const body = await request.json();
  const { favoriteGenres } = body as { favoriteGenres?: { id: number; name: string }[] };

  if (!favoriteGenres || !Array.isArray(favoriteGenres)) {
    return badRequest("favoriteGenres is required and must be an array");
  }

  const now = new Date();

  await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({ onboardingCompletedAt: now })
      .where(eq(users.id, userId));

    await tx
      .delete(userPreferences)
      .where(
        and(
          eq(userPreferences.userId, userId),
          eq(userPreferences.key, "favorite_genres"),
        ),
      );

    await tx
      .insert(userPreferences)
      .values({
        userId,
        key: "favorite_genres",
        value: favoriteGenres,
      });
  });

  return successResponse({ completed: true });
}
