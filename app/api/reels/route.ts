import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { movies } from "@/lib/db/schema";
import { successResponse } from "@/lib/api/response";
import { eq } from "drizzle-orm";

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

const REELS_PER_PAGE = 8;
const MAX_TMDB_PAGES = 5;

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
}

interface TMDBDiscoverResponse {
  results: TMDBMovie[];
  page: number;
  total_pages: number;
  total_results: number;
}

async function ensureTrailer(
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
    await db
      .update(movies)
      .set({ trailerKey: "__none__" })
      .where(eq(movies.id, movieId));
    return { trailerKey: null, trailerName: null };
  } catch {
    return { trailerKey: null, trailerName: null };
  }
}

async function fetchTMDBPage(page: number): Promise<TMDBDiscoverResponse | null> {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const url = `${TMDB_BASE}/discover/movie?api_key=${API_KEY}&language=en-US&sort_by=primary_release_date.desc&include_adult=false&primary_release_date.lte=${today}&vote_count.gte=200&page=${page}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const seed = Math.min(Math.max(0, Number(searchParams.get("seed")) || 0), 99);
  const startTMDBPage = (page - 1) * MAX_TMDB_PAGES + 1 + seed * MAX_TMDB_PAGES;

  try {
    const allReels: any[] = [];
    let currentPage = startTMDBPage;
    let lastTMDBPage = startTMDBPage;
    let hasMore = true;

    // Accumulate reels across TMDB pages until we have enough or run out
    while (allReels.length < REELS_PER_PAGE && currentPage < startTMDBPage + MAX_TMDB_PAGES) {
      const data = await fetchTMDBPage(currentPage);
      if (!data || !data.results.length) {
        hasMore = false;
        break;
      }

      lastTMDBPage = data.page;
      hasMore = data.page < data.total_pages;

      const batch = await Promise.all(
        data.results.map(async (item) => {
          const { trailerKey, trailerName } = await ensureTrailer(item.id);
          if (!trailerKey) return null;
          return {
            id: `reel-${item.id}`,
            trailerKey,
            trailerName,
            movieId: item.id,
            movieTitle: item.title || "Unknown",
            moviePoster: item.poster_path,
            movieBackdrop: item.backdrop_path,
            caption: item.overview || null,
            likes: 0,
          };
        }),
      );

      for (const reel of batch) {
        if (reel && allReels.length < REELS_PER_PAGE) {
          allReels.push(reel);
        }
      }

      currentPage++;
    }

    return successResponse(allReels, {
      meta: {
        page,
        seed,
        hasMore,
      },
    });
  } catch {
    return successResponse([]);
  }
}
