import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { userMovieEntries } from "@/lib/db/schema";
import { successResponse, unauthorized, notFound } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, and } from "drizzle-orm";
import { time } from "@/lib/api/timing";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ movieId: string }> },
) {
  return time("DELETE /api/user-movies/:id", async () => {
    const userId = await requireAuth();
    if (!userId) return unauthorized();

    const { movieId } = await params;

    const existing = await db
      .select()
      .from(userMovieEntries)
      .where(
        and(
          eq(userMovieEntries.userId, userId),
          eq(userMovieEntries.movieId, Number(movieId)),
        ),
      )
      .limit(1)
      .then((r) => r[0] || null);

    if (!existing) return notFound("Movie not in your list");

    await db
      .delete(userMovieEntries)
      .where(eq(userMovieEntries.id, existing.id));

    return successResponse({ deleted: true });
  });
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ movieId: string }> },
) {
  return time("GET /api/user-movies/:id", async () => {
    const userId = await requireAuth();
    if (!userId) return unauthorized();

    const { movieId } = await params;

    const entry = await db
      .select()
      .from(userMovieEntries)
      .where(
        and(
          eq(userMovieEntries.userId, userId),
          eq(userMovieEntries.movieId, Number(movieId)),
        ),
      )
      .limit(1)
      .then((r) => r[0] || null);

    return successResponse(entry);
  });
}
