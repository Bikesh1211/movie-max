import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { movies } from "@/lib/db/schema";
import { cachedJson } from "@/lib/api/cached-response";
import { cacheGet, cacheSet } from "@/lib/cache";
import { inArray, eq } from "drizzle-orm";

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;
const PER_PAGE = 10;

interface TMDBVideosResponse {
  results: { key: string; name: string; site: string; type: string }[];
}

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

interface TMDBDiscoverResponse {
  results: TMDBMovie[];
  page: number;
  total_pages: number;
  total_results: number;
}

function buildReel(movie: TMDBMovie, trailerKey: string, trailerName: string | null) {
  return {
    id: `reel-${movie.id}`,
    trailerKey,
    trailerName,
    movieId: movie.id,
    movieTitle: movie.title || "Unknown",
    moviePoster: movie.poster_path,
    movieBackdrop: movie.backdrop_path,
    caption: movie.overview || null,
    voteAverage: movie.vote_average,
    releaseDate: movie.release_date || null,
    genreIds: movie.genre_ids || [],
    likes: 0,
  };
}

async function fetchDiscoverPage(
  page: number,
  extraParams: string,
): Promise<TMDBMovie[]> {
  const url = `${TMDB_BASE}/discover/movie?api_key=${API_KEY}&language=en-US&sort_by=popularity.desc&include_adult=false&vote_count.gte=200&page=${page}&${extraParams}`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const data: TMDBDiscoverResponse = await res.json();
  return data.results;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const seed = Math.min(Math.max(0, Number(searchParams.get("seed")) || 0), 99);
  const excludeRaw = searchParams.get("exclude");
  const excludeSet = excludeRaw ? new Set(excludeRaw.split(",").map(Number).filter(Boolean)) : new Set<number>();

  const cacheKey = `reels:v2:${page}:${seed}`;
  const cached = cacheGet<{ reels: unknown[]; hasMore: boolean }>(cacheKey);
  if (cached) {
    return cachedJson(cached.reels, { meta: { page, seed, hasMore: cached.hasMore } }, 120);
  }

  try {
    const today = new Date().toISOString().slice(0, 10);
    const recentYear = new Date().getFullYear() - 2;
    const recentStart = `${recentYear}-01-01`;

    // Fetch recent movies (post-2023) and all-time popular, merge for variety
    const [recentMovies, popularMovies] = await Promise.all([
      fetchDiscoverPage(page, `primary_release_date.gte=${recentStart}&primary_release_date.lte=${today}`),
      fetchDiscoverPage(page + 5, `primary_release_date.lte=${today}`),
    ]);

    const seenIds = new Set<number>();
    const merged: TMDBMovie[] = [];

    // Interleave: 2 recent, 1 popular
    let ri = 0;
    let pi = 0;
    while (merged.length < 40 && (ri < recentMovies.length || pi < popularMovies.length)) {
      for (let i = 0; i < 2 && ri < recentMovies.length; i++) {
        const m = recentMovies[ri++];
        if (!seenIds.has(m.id)) {
          seenIds.add(m.id);
          merged.push(m);
        }
      }
      for (let i = 0; i < 1 && pi < popularMovies.length; i++) {
        const m = popularMovies[pi++];
        if (!seenIds.has(m.id)) {
          seenIds.add(m.id);
          merged.push(m);
        }
      }
    }

    // Filter out excluded movies
    const filtered = excludeSet.size > 0 ? merged.filter((m) => !excludeSet.has(m.id)) : merged;

    const movieIds = filtered.map((m) => m.id);

    // Batch query DB for cached trailers
    const dbCached = await db
      .select({ id: movies.id, trailerKey: movies.trailerKey, trailerName: movies.trailerName })
      .from(movies)
      .where(inArray(movies.id, movieIds));

    const dbMap = new Map(dbCached.map((m) => [m.id, m]));

    const needFetch: number[] = [];
    const trailerMap = new Map<number, { key: string | null; name: string | null }>();

    for (const id of movieIds) {
      const c = dbMap.get(id);
      if (!c) {
        needFetch.push(id);
      } else if (c.trailerKey === "__none__") {
        trailerMap.set(id, { key: null, name: null });
      } else if (c.trailerKey) {
        trailerMap.set(id, { key: c.trailerKey, name: c.trailerName });
      } else {
        needFetch.push(id);
      }
    }

    if (needFetch.length > 0) {
      const videoResults = await Promise.allSettled(
        needFetch.map((id) =>
          fetch(`${TMDB_BASE}/movie/${id}/videos?api_key=${API_KEY}&language=en-US`)
            .then((r) => (r.ok ? r.json() : null))
            .then((data: TMDBVideosResponse | null) => {
              const trailer = data?.results?.find(
                (v) => v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser"),
              );
              return { id, key: trailer?.key || "__none__", name: trailer?.name || null };
            }),
        ),
      );

      const dbUpdates: { id: number; key: string; name: string | null }[] = [];

      for (const settled of videoResults) {
        if (settled.status === "fulfilled") {
          const { id, key, name } = settled.value;
          trailerMap.set(id, { key: key === "__none__" ? null : key, name });
          if (key !== "__none__") {
            dbUpdates.push({ id, key, name });
          }
        }
      }

      await Promise.all(
        dbUpdates.map((u) =>
          db
            .update(movies)
            .set({ trailerKey: u.key, trailerName: u.name })
            .where(eq(movies.id, u.id)),
        ),
      );
    }

    const allReels: unknown[] = [];
    for (const movie of filtered) {
      if (allReels.length >= PER_PAGE) break;
      const t = trailerMap.get(movie.id);
      if (t?.key) {
        allReels.push(buildReel(movie, t.key, t.name));
      }
    }

    const hasMore = recentMovies.length > 0 || popularMovies.length > 0;
    cacheSet(cacheKey, { reels: allReels, hasMore }, 300_000);

    return cachedJson(allReels, { meta: { page, seed, hasMore } }, 120);
  } catch {
    return cachedJson([]);
  }
}
