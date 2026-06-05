import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { posts, users } from "@/lib/db/schema";
import {
  successResponse,
  createdResponse,
  badRequest,
  unauthorized,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, desc, sql } from "drizzle-orm";
import { logActivity } from "@/lib/activity";

const VALID_TYPES = ["reel", "discussion", "trailer"] as const;

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const limit = Math.min(Number(searchParams.get("limit")) || 20, 50);
  const offset = Math.max(Number(searchParams.get("offset")) || 0, 0);

  let where = sql`1=1`;
  if (type && VALID_TYPES.includes(type as typeof VALID_TYPES[number])) {
    where = sql`${where} AND ${posts.type} = ${type}`;
  }

  const data = await db
    .select({
      id: posts.id,
      type: posts.type,
      videoUrl: posts.videoUrl,
      thumbnailUrl: posts.thumbnailUrl,
      title: posts.title,
      trailerKey: posts.trailerKey,
      trailerName: posts.trailerName,
      trailerSite: posts.trailerSite,
      caption: posts.caption,
      movieId: posts.movieId,
      likes: posts.likes,
      createdAt: posts.createdAt,
      updatedAt: posts.updatedAt,
      user: {
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        avatarUrl: users.avatarUrl,
      },
    })
    .from(posts)
    .innerJoin(users, eq(posts.userId, users.id))
    .where(where)
    .orderBy(desc(posts.createdAt))
    .limit(limit)
    .offset(offset);

  return successResponse(data);
}

export async function POST(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const body = await request.json();
  const { type, videoUrl, thumbnailUrl, title, trailerKey, trailerName, caption, movieId } = body;

  if (!type || !VALID_TYPES.includes(type)) {
    return badRequest("type must be one of: reel, discussion, trailer");
  }

  if (type === "trailer" && (!movieId || !trailerKey)) {
    return badRequest("trailer posts require movieId and trailerKey");
  }

  if (type === "discussion" && !title) {
    return badRequest("discussion posts require a title");
  }

  if (type === "reel" && !videoUrl) {
    return badRequest("reel posts require a videoUrl");
  }

  const post = await db
    .insert(posts)
    .values({
      userId,
      type,
      videoUrl,
      thumbnailUrl,
      title,
      trailerKey,
      trailerName,
      caption,
      movieId: movieId ? Number(movieId) : null,
    })
    .returning();

  logActivity(userId, "post", {
    postId: post[0].id,
    postTitle: title || null,
    postType: type,
    movieId: movieId ? Number(movieId) : null,
  });

  return createdResponse(post[0]);
}
