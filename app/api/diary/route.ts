import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { diaryEntries, movies } from "@/lib/db/schema";
import {
  successResponse,
  createdResponse,
  badRequest,
  unauthorized,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, desc } from "drizzle-orm";
import { logActivity } from "@/lib/activity";

export async function GET() {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const data = await db
    .select({
      id: diaryEntries.id,
      rating: diaryEntries.rating,
      review: diaryEntries.review,
      watchedAt: diaryEntries.watchedAt,
      createdAt: diaryEntries.createdAt,
      movie: {
        id: movies.id,
        title: movies.title,
        posterPath: movies.posterPath,
        releaseDate: movies.releaseDate,
      },
    })
    .from(diaryEntries)
    .innerJoin(movies, eq(diaryEntries.movieId, movies.id))
    .where(eq(diaryEntries.userId, userId))
    .orderBy(desc(diaryEntries.watchedAt));

  return successResponse(data);
}

export async function POST(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const body = await request.json();
  const { movieId, rating, review, watchedAt } = body;

  if (!movieId) return badRequest("movieId is required");

  const entry = await db
    .insert(diaryEntries)
    .values({
      userId,
      movieId: Number(movieId),
      rating: rating || null,
      review: review || null,
      watchedAt: watchedAt ? new Date(watchedAt) : new Date(),
    })
    .returning();

  if (rating) {
    const movie = await db
      .select({ title: movies.title, posterPath: movies.posterPath })
      .from(movies)
      .where(eq(movies.id, Number(movieId)))
      .limit(1)
      .then((r) => r[0]);

    logActivity(userId, "rating", {
      movieId: Number(movieId),
      movieTitle: movie?.title || null,
      moviePoster: movie?.posterPath || null,
      rating,
    });
  }

  return createdResponse(entry[0]);
}
