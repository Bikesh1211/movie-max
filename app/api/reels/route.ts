import { db } from "@/lib/db";
import { movies } from "@/lib/db/schema";
import { successResponse } from "@/lib/api/response";
import { eq } from "drizzle-orm";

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

export async function GET() {
  try {
    const url = `${TMDB_BASE}/trending/movie/week?api_key=${API_KEY}&language=en-US`;
    const res = await fetch(url);
    if (!res.ok) return successResponse([]);
    const data: TMDBTrendingResponse = await res.json();
    const items = data.results.slice(0, 20);

    const results = await Promise.all(
      items.map(async (item) => {
        const { trailerKey, trailerName } = await ensureTrailer(item.id);
        if (!trailerKey) return null;

        return {
          id: `reel-${item.id}`,
          trailerKey,
          trailerName,
          movieId: item.id,
          movieTitle: item.title || item.name || "Unknown",
          moviePoster: item.poster_path,
          movieBackdrop: item.backdrop_path,
          caption: item.overview || null,
          likes: 0,
        };
      }),
    );

    const reels = results.filter(Boolean) as NonNullable<typeof results[number]>[];
    return successResponse(reels);
  } catch {
    return successResponse([]);
  }
}
