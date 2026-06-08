import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { watchlistItems, movies } from "@/lib/db/schema";
import {
  successResponse,
  createdResponse,
  badRequest,
  unauthorized,
  conflict,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, and, desc } from "drizzle-orm";
import { logActivity } from "@/lib/activity";

export async function GET() {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const data = await db
    .select({
      id: watchlistItems.id,
      notes: watchlistItems.notes,
      createdAt: watchlistItems.createdAt,
      movie: {
        id: movies.id,
        title: movies.title,
        posterPath: movies.posterPath,
        releaseDate: movies.releaseDate,
        voteAverage: movies.voteAverage,
      },
    })
    .from(watchlistItems)
    .innerJoin(movies, eq(watchlistItems.movieId, movies.id))
    .where(eq(watchlistItems.userId, userId))
    .orderBy(desc(watchlistItems.createdAt));

  return successResponse(data);
}

export async function POST(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const body = await request.json();
  const { movieId, notes } = body;

  if (!movieId) return badRequest("movieId is required");

  const existing = await db
    .select()
    .from(watchlistItems)
    .where(
      and(
        eq(watchlistItems.userId, userId),
        eq(watchlistItems.movieId, Number(movieId)),
      ),
    )
    .limit(1);

  if (existing.length) return conflict("Movie already in watchlist");

  const item = await db
    .insert(watchlistItems)
    .values({
      userId,
      movieId: Number(movieId),
      notes: notes || null,
    })
    .returning();

  const movie = await db
    .select({ title: movies.title, posterPath: movies.posterPath })
    .from(movies)
    .where(eq(movies.id, Number(movieId)))
    .limit(1)
    .then((r) => r[0]);

  logActivity(userId, "watchlist_add", {
    movieId: Number(movieId),
    movieTitle: movie?.title || null,
    moviePoster: movie?.posterPath || null,
  });

  return createdResponse(item[0]);
}

export async function DELETE(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { searchParams } = new URL(request.url);
  const movieId = searchParams.get("movieId");

  if (!movieId) return badRequest("movieId is required");

  await db
    .delete(watchlistItems)
    .where(
      and(
        eq(watchlistItems.userId, userId),
        eq(watchlistItems.movieId, Number(movieId)),
      ),
    );

  return successResponse({ deleted: true });
}
