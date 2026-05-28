import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { reviews, users, movies, posts } from "@/lib/db/schema";
import { successResponse } from "@/lib/api/response";
import { eq, desc, sql } from "drizzle-orm";

interface FeedRow {
  id: string;
  type: string;
  content: string | null;
  rating: number | null;
  likes: number;
  createdAt: Date;
  videoUrl: string | null;
  thumbnailUrl: string | null;
  title: string | null;
  trailerKey: string | null;
  trailerName: string | null;
  caption: string | null;
  movieId: number | null;
  movieTitle: string | null;
  moviePoster: string | null;
  movieBackdrop: string | null;
  username: string;
  displayName: string;
  avatarUrl: string | null;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const limit = Math.min(Number(searchParams.get("limit")) || 10, 30);
  const offset = Math.max(Number(searchParams.get("offset")) || 0, 0);

  const rawReviews = await db
    .select({
      id: reviews.id,
      content: reviews.content,
      rating: reviews.rating,
      likes: reviews.likes,
      createdAt: reviews.createdAt,
      trailerKey: movies.trailerKey,
      trailerName: movies.trailerName,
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
    .orderBy(desc(reviews.createdAt))
    .limit(limit)
    .offset(offset);

  const reviewsData: FeedRow[] = rawReviews.map((r) => ({
    id: r.id,
    type: "review",
    content: r.content,
    rating: r.rating,
    likes: r.likes,
    createdAt: r.createdAt,
    videoUrl: null,
    thumbnailUrl: null,
    title: null,
    trailerKey: r.trailerKey,
    trailerName: r.trailerName,
    caption: null,
    movieId: r.movieId,
    movieTitle: r.movieTitle,
    moviePoster: r.moviePoster,
    movieBackdrop: r.movieBackdrop,
    username: r.username,
    displayName: r.displayName,
    avatarUrl: r.avatarUrl,
  }));

  const rawPosts = await db
    .select({
      id: posts.id,
      type: posts.type,
      likes: posts.likes,
      createdAt: posts.createdAt,
      videoUrl: posts.videoUrl,
      thumbnailUrl: posts.thumbnailUrl,
      title: posts.title,
      trailerKey: posts.trailerKey,
      trailerName: posts.trailerName,
      caption: posts.caption,
      movieId: posts.movieId,
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
    })
    .from(posts)
    .innerJoin(users, eq(posts.userId, users.id))
    .orderBy(desc(posts.createdAt))
    .limit(limit)
    .offset(offset);

  const postsData: FeedRow[] = rawPosts.map((p) => ({
    id: p.id,
    type: p.type,
    content: null,
    rating: null,
    likes: p.likes,
    createdAt: p.createdAt,
    videoUrl: p.videoUrl,
    thumbnailUrl: p.thumbnailUrl,
    title: p.title,
    trailerKey: p.trailerKey,
    trailerName: p.trailerName,
    caption: p.caption,
    movieId: p.movieId,
    movieTitle: null,
    moviePoster: null,
    movieBackdrop: null,
    username: p.username,
    displayName: p.displayName,
    avatarUrl: p.avatarUrl,
  }));

  const merged = [...reviewsData, ...postsData]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, limit);

  const totalCount = reviewsData.length + postsData.length;
  const hasMore = totalCount >= limit;
  const nextCursor = merged.length > 0
    ? merged[merged.length - 1].createdAt.toISOString()
    : null;

  return successResponse(merged, { cursor: nextCursor, hasMore, offset: offset + limit });
}
