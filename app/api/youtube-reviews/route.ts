import { NextRequest, NextResponse } from "next/server";
import { cachedJson, cachedErrorJson } from "@/lib/api/cached-response";
import { cacheGet, cacheSet } from "@/lib/cache";

const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

interface TMDBMovie {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  release_date: string;
  vote_average: number;
  genre_ids: number[];
}

interface YouTubeSearchItem {
  id: { videoId: string };
  snippet: {
    title: string;
    description: string;
    channelTitle: string;
    channelId: string;
    publishedAt: string;
    thumbnails: {
      default: { url: string };
      medium: { url: string };
      high: { url: string };
    };
  };
}

/* ---------- POPULAR MOVIES ---------- */

async function getPopularMovies(): Promise<TMDBMovie[]> {
  const cacheKey = "yt-reviews:popular-movies";
  const cached = cacheGet<TMDBMovie[]>(cacheKey);
  if (cached) return cached;

  const today = new Date().toISOString().slice(0, 10);
  const urls = Array.from({ length: 3 }, (_, i) =>
    `${TMDB_BASE}/discover/movie?api_key=${TMDB_KEY}&language=en-US&sort_by=popularity.desc&include_adult=false&primary_release_date.lte=${today}&vote_count.gte=100&page=${i + 1}`,
  );

  const pages = await Promise.all(
    urls.map((u) => fetch(u).then((r) => (r.ok ? r.json() : null))),
  );

  const movies: TMDBMovie[] = [];
  for (const page of pages) {
    if (page?.results) movies.push(...page.results);
  }

  // deduplicate by id
  const seen = new Set<number>();
  const unique = movies.filter((m) => {
    if (seen.has(m.id)) return false;
    seen.add(m.id);
    return true;
  });

  cacheSet(cacheKey, unique, 600_000); // 10 min
  return unique;
}

/* ---------- YOUTUBE REVIEWS ---------- */

async function searchYouTubeReviews(
  movieId: string,
  movieTitle: string,
  year: string | null,
): Promise<unknown[]> {
  const cacheKey = `yt-reviews:${movieId}`;
  const cached = cacheGet<{ videos: unknown[] }>(cacheKey);
  if (cached) return cached.videos;

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new MissingKeyError();
  }

  const query = year
    ? `${movieTitle} ${year} review`
    : `${movieTitle} review`;

  const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&type=video&maxResults=20&key=${apiKey}`;
  const res = await fetch(url);
  const data = await res.json();

  if (data.error) {
    console.error("[youtube-reviews] API error:", data.error);
    const reason = data.error.errors?.[0]?.reason;
    const detailReason = data.error.details?.[0]?.reason;

    if (reason === "accessNotConfigured" || reason === "youtubeSignupRequired") {
      const err = new Error(data.error.message) as Error & { code: string; projectId?: string };
      err.code = "API_NOT_ENABLED";
      const match = data.error.message.match(/project\s+(\d+)/);
      if (match) err.projectId = match[1];
      throw err;
    }
    if (reason === "forbidden" || detailReason === "API_KEY_SERVICE_BLOCKED") {
      const err = new Error("YouTube API key is restricted and blocks this API. Remove API restrictions or enable YouTube Data API v3 for this key.") as Error & { code: string };
      err.code = "API_KEY_BLOCKED";
      throw err;
    }
    throw new Error(data.error.message || "YouTube API error");
  }

  const videos = (data.items || []).map((item: YouTubeSearchItem) => ({
    videoId: item.id.videoId,
    title: item.snippet.title,
    description: item.snippet.description,
    channelTitle: item.snippet.channelTitle,
    channelId: item.snippet.channelId,
    thumbnailUrl:
      item.snippet.thumbnails.high?.url ||
      item.snippet.thumbnails.medium?.url ||
      item.snippet.thumbnails.default?.url,
    publishedAt: item.snippet.publishedAt,
  }));

  cacheSet(cacheKey, { videos }, 3_600_000);
  return videos;
}

class MissingKeyError extends Error {
  constructor() {
    super("YouTube API key not configured");
    this.name = "MissingKeyError";
  }
}

/* ---------- ROUTE ---------- */

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const movieId = searchParams.get("movieId");
  const movieTitle = searchParams.get("movieTitle");

  // No params = return popular movies
  if (!movieId) {
    try {
      const movies = await getPopularMovies();
      return cachedJson(movies, { meta: { total: movies.length } }, 60);
    } catch {
      return cachedErrorJson("Failed to fetch movies");
    }
  }

  // Has movieId = return YouTube reviews for that movie
  if (!movieTitle) {
    return cachedErrorJson("movieTitle is required", 400);
  }

  const year = searchParams.get("year");

  try {
    const videos = await searchYouTubeReviews(movieId, movieTitle, year);
    return cachedJson(videos, { meta: { movieId, total: videos.length } }, 120);
  } catch (err) {
    if (err instanceof MissingKeyError) {
      return cachedErrorJson(
        "YouTube API key not configured. Set YOUTUBE_API_KEY in .env",
        503,
        60,
      );
    }
    if (err instanceof Error) {
      const code = (err as Error & { code: string }).code;
      if (code === "API_NOT_ENABLED") {
        const e = err as Error & { code: string; projectId?: string };
        return NextResponse.json(
          { error: e.message, code: "API_NOT_ENABLED", projectId: e.projectId || null },
          { status: 502 },
        );
      }
      if (code === "API_KEY_BLOCKED") {
        return cachedErrorJson(err.message, 502, 60);
      }
    }
    return cachedErrorJson(
      err instanceof Error ? err.message : "Failed to fetch YouTube reviews",
      502,
    );
  }
}
