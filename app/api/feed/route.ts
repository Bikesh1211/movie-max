import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { reviews, users, movies, posts } from "@/lib/db/schema";
import { successResponse } from "@/lib/api/response";
import { eq, desc, sql } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const cursor = searchParams.get("cursor");
  const limit = Math.min(Number(searchParams.get("limit")) || 10, 30);
  const offset = Math.max(Number(searchParams.get("offset")) || 0, 0);

  const cursorDate = cursor ? new Date(cursor) : new Date();

  const reviewsData = await db
    .select({
      id: reviews.id,
      type: sql<string>`'review'`,
      content: reviews.content,
      rating: reviews.rating,
      likes: reviews.likes,
      createdAt: reviews.createdAt,
      videoUrl: sql<string | null>`NULL`,
      thumbnailUrl: sql<string | null>`NULL`,
      title: sql<string | null>`NULL`,
      trailerKey: movies.trailerKey,
      trailerName: movies.trailerName,
      caption: sql<string | null>`NULL`,
      movieId: movies.id,
      movieTitle: movies.title,
      moviePoster: movies.posterPath,
      movieBackdrop: movies.backdropPath,
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
    })
    .from(reviews)
    .innerJoin(users, eq(reviews.userId, users.id))
    .innerJoin(movies, eq(reviews.movieId, movies.id))
    .where(sql`${reviews.createdAt} < ${cursorDate}`)
    .orderBy(desc(reviews.createdAt))
    .limit(limit);

  const postsData = await db
    .select({
      id: posts.id,
      type: posts.type,
      content: sql<string | null>`NULL`,
      rating: sql<number | null>`NULL`,
      likes: posts.likes,
      createdAt: posts.createdAt,
      videoUrl: posts.videoUrl,
      thumbnailUrl: posts.thumbnailUrl,
      title: posts.title,
      trailerKey: posts.trailerKey,
      trailerName: posts.trailerName,
      caption: posts.caption,
      movieId: posts.movieId,
      movieTitle: sql<string | null>`NULL`,
      moviePoster: sql<string | null>`NULL`,
      movieBackdrop: sql<string | null>`NULL`,
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
    })
    .from(posts)
    .innerJoin(users, eq(posts.userId, users.id))
    .where(sql`${posts.createdAt} < ${cursorDate}`)
    .orderBy(desc(posts.createdAt))
    .limit(limit);

  const merged = [...reviewsData, ...postsData]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);

  const totalCount = reviewsData.length + postsData.length;
  const hasMore = totalCount >= limit;
  const nextCursor = merged.length > 0
    ? merged[merged.length - 1].createdAt.toISOString()
    : null;

  return successResponse(merged, {
    cursor: nextCursor,
    hasMore,
    offset: offset + limit,
  });
}
