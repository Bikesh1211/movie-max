import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { reviews, users, movies, posts } from "@/lib/db/schema";
import { successResponse } from "@/lib/api/response";
import { eq, desc } from "drizzle-orm";

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

interface TMDBVideosResponse {
  results: { key: string; name: string; site: string; type: string }[];
}

interface TMDBTrendingItem {
  id: number;
  title?: string;
  name?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  media_type: string;
  release_date?: string;
  vote_average: number;
}

interface TMDBTrendingResponse {
  results: TMDBTrendingItem[];
}

async function ensureMovieTrailer(
  movieId: number,
): Promise<{ trailerKey: string | null; trailerName: string | null }> {
  try {
    const cached = await db
      .select({ trailerKey: movies.trailerKey, trailerName: movies.trailerName })
      .from(movies)
      .where(eq(movies.id, movieId))
      .limit(1);

    if (cached.length && cached[0].trailerKey && cached[0].trailerKey !== "__none__") {
      return { trailerKey: cached[0].trailerKey, trailerName: cached[0].trailerName };
    }
    if (cached.length && cached[0].trailerKey === "__none__") {
      return { trailerKey: null, trailerName: null };
    }

    const url = `${TMDB_BASE}/movie/${movieId}/videos?api_key=${API_KEY}&language=en-US`;
    const res = await fetch(url);
    if (!res.ok) return { trailerKey: null, trailerName: null };
    const data: TMDBVideosResponse = await res.json();
    const trailer = data.results.find(
      (v) => v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser"),
    );
    if (trailer) {
      await db
        .update(movies)
        .set({ trailerKey: trailer.key, trailerName: trailer.name })
        .where(eq(movies.id, movieId));
      return { trailerKey: trailer.key, trailerName: trailer.name };
    }
    return { trailerKey: null, trailerName: null };
  } catch {
    return { trailerKey: null, trailerName: null };
  }
}

async function getTrendingMovieTrailers(
  count: number,
): Promise<
  {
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
  }[]
> {
  try {
    const url = `${TMDB_BASE}/trending/movie/week?api_key=${API_KEY}&language=en-US`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data: TMDBTrendingResponse = await res.json();
    const items = data.results.slice(0, count);

    const results = await Promise.all(
      items.map(async (item) => {
        const { trailerKey, trailerName } = await ensureMovieTrailer(item.id);
        if (!trailerKey) return null;

        const now = new Date();
        return {
          id: `trending-${item.id}`,
          type: "recommended",
          content: item.overview || null,
          rating: Math.round(item.vote_average / 2),
          likes: 0,
          createdAt: now,
          videoUrl: null,
          thumbnailUrl: null,
          title: null,
          trailerKey,
          trailerName,
          caption: item.overview || null,
          movieId: item.id,
          movieTitle: item.title || item.name || null,
          moviePoster: item.poster_path,
          movieBackdrop: item.backdrop_path,
          username: "cineSphere",
          displayName: "Recommended",
          avatarUrl: null,
        };
      }),
    );

    return results.filter(Boolean) as NonNullable<typeof results[number]>[];
  } catch {
    return [];
  }
}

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

  const reviewsData: FeedRow[] = await Promise.all(
    rawReviews.map(async (r) => {
      const { trailerKey, trailerName } = await ensureMovieTrailer(r.movieId);
      return {
        id: r.id,
        type: "review",
        content: r.content,
        rating: r.rating,
        likes: r.likes,
        createdAt: r.createdAt,
        videoUrl: null,
        thumbnailUrl: null,
        title: null,
        trailerKey,
        trailerName,
        caption: null,
        movieId: r.movieId,
        movieTitle: r.movieTitle,
        moviePoster: r.moviePoster,
        movieBackdrop: r.movieBackdrop,
        username: r.username,
        displayName: r.displayName,
        avatarUrl: r.avatarUrl,
      };
    }),
  );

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

  const trending = offset === 0 ? await getTrendingMovieTrailers(3) : [];

  const merged = [...reviewsData, ...trending, ...postsData]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, limit);

  const totalCount = reviewsData.length + postsData.length;
  const hasMore = totalCount >= limit;
  const nextCursor = merged.length > 0
    ? merged[merged.length - 1].createdAt.toISOString()
    : null;

  return successResponse(merged, { cursor: nextCursor, hasMore, offset: offset + limit });
}
