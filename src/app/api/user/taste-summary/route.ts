import { db } from "@/lib/db";
import { userMovieEntries, movies } from "@/lib/db/schema";
import {
  successResponse,
  unauthorized,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, and, sql } from "drizzle-orm";

export async function GET() {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const rows = await db
    .select({
      genres: movies.genres,
    })
    .from(userMovieEntries)
    .innerJoin(movies, eq(userMovieEntries.movieId, movies.id))
    .where(
      and(
        eq(userMovieEntries.userId, userId),
        eq(userMovieEntries.status, "watched"),
      ),
    );

  const genreCounts = new Map<string, number>();

  for (const row of rows) {
    if (row.genres && Array.isArray(row.genres)) {
      for (const g of row.genres as { id: number; name: string }[]) {
        genreCounts.set(g.name, (genreCounts.get(g.name) || 0) + 1);
      }
    }
  }

  const sorted = [...genreCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name]) => name);

  return successResponse({
    topGenres: sorted,
    summary:
      sorted.length > 0
        ? sorted.join(", ")
        : null,
  });
}
