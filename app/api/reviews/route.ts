import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { reviews, users, movies } from "@/lib/db/schema";
import {
  successResponse,
  createdResponse,
  badRequest,
  unauthorized,
} from "@/lib/api/response";
import { requireAuth, getAuth } from "@/lib/auth/clerk";
import { eq, desc, and, sql } from "drizzle-orm";
import { logActivity } from "@/lib/activity";
import { addXP } from "@/lib/xp";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const movieId = searchParams.get("movieId");
  const username = searchParams.get("username");
  const limit = Math.min(Number(searchParams.get("limit")) || 20, 50);
  const offset = Math.max(Number(searchParams.get("offset")) || 0, 0);

  let where = sql`1=1`;

  if (movieId) {
    where = sql`${where} AND ${reviews.movieId} = ${Number(movieId)}`;
  }
  if (username) {
    const user = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.username, username))
      .limit(1);
    if (user.length) {
      where = sql`${where} AND ${reviews.userId} = ${user[0].id}`;
    }
  }

  const data = await db
    .select({
      id: reviews.id,
      content: reviews.content,
      rating: reviews.rating,
      likes: reviews.likes,
      createdAt: reviews.createdAt,
      user: {
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        avatarUrl: users.avatarUrl,
      },
      movie: {
        id: movies.id,
        title: movies.title,
        posterPath: movies.posterPath,
        trailerKey: movies.trailerKey,
        trailerName: movies.trailerName,
      },
    })
    .from(reviews)
    .innerJoin(users, eq(reviews.userId, users.id))
    .innerJoin(movies, eq(reviews.movieId, movies.id))
    .where(where)
    .orderBy(desc(reviews.createdAt))
    .limit(limit)
    .offset(offset);

  let myReview = null;
  if (movieId) {
    const session = await getAuth();
    if (session?.userId) {
      myReview = data.find((r) => r.user.id === session.userId) || null;
    }
  }

  return successResponse(data, myReview ? { myReview } : undefined);
}

export async function POST(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const body = await request.json();
  const { movieId, content, rating } = body;

  if (!movieId || !content || !rating) {
    return badRequest("movieId, content, and rating are required");
  }
  if (rating < 1 || rating > 5) {
    return badRequest("Rating must be between 1 and 5");
  }

  const existing = await db
    .select({ id: reviews.id })
    .from(reviews)
    .where(and(eq(reviews.userId, userId), eq(reviews.movieId, Number(movieId))))
    .limit(1);

  let review;
  let isUpdate = false;

  if (existing.length) {
    isUpdate = true;
    const updated = await db
      .update(reviews)
      .set({ content, rating })
      .where(eq(reviews.id, existing[0].id))
      .returning();
    review = updated[0];
  } else {
    const inserted = await db
      .insert(reviews)
      .values({ userId, movieId: Number(movieId), content, rating })
      .returning();
    review = inserted[0];
  }

  const movie = await db
    .select({ title: movies.title, posterPath: movies.posterPath })
    .from(movies)
    .where(eq(movies.id, Number(movieId)))
    .limit(1)
    .then((r) => r[0]);

  if (!isUpdate) {
    logActivity(userId, "review", {
      movieId: Number(movieId),
      movieTitle: movie?.title || null,
      moviePoster: movie?.posterPath || null,
      rating,
      reviewPreview: content.slice(0, 200),
    });
  }

  const xpResult = await addXP(userId, "review", "movie", String(movieId));

  if (isUpdate) {
    return successResponse(review, xpResult.awarded ? { xp: xpResult } : undefined);
  }
  return createdResponse(review, xpResult.awarded ? { xp: xpResult } : undefined);
}
