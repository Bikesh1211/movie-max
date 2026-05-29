import { NextRequest } from "next/server";
import { cachedJson } from "@/lib/api/cached-response";
import { cacheGet, cacheSet } from "@/lib/cache";

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

const CLIPS_PER_PAGE = 12;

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

const CLIP_TYPES = ["Clip", "Behind the Scenes", "Featurette", "Bloopers"];

function buildClip(movie: TMDBMovie, videoKey: string, videoName: string | null, videoType: string) {
  return {
    id: `clip-${movie.id}-${videoKey}`,
    videoKey,
    videoName,
    videoType,
    movieId: movie.id,
    movieTitle: movie.title || "Unknown",
    moviePoster: movie.poster_path,
    movieBackdrop: movie.backdrop_path,
    caption: movie.overview || null,
  };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const seed = Math.min(Math.max(0, Number(searchParams.get("seed")) || 0), 99);

  const cacheKey = `clips:${seed}`;
  const cached = cacheGet<{ clips: unknown[]; hasMore: boolean }>(cacheKey);
  if (cached) {
    return cachedJson(cached.clips, { meta: { seed, hasMore: cached.hasMore } }, 120);
  }

  try {
    const today = new Date().toISOString().slice(0, 10);

    // Fetch 3 pages of popular movies to find enough with clips
    const moviePromises = Array.from({ length: 3 }, (_, i) => {
      const tmdbPage = seed % 3 + i + 1;
      const url = `${TMDB_BASE}/discover/movie?api_key=${API_KEY}&language=en-US&sort_by=popularity.desc&include_adult=false&primary_release_date.lte=${today}&vote_count.gte=100&page=${tmdbPage}`;
      return fetch(url).then((r) => (r.ok ? r.json() : null));
    });

    const pages = await Promise.all(moviePromises);
    const allMovies: TMDBMovie[] = [];
    for (const page of pages) {
      if (page?.results) allMovies.push(...page.results);
    }

    if (allMovies.length === 0) return cachedJson([]);

    // Fetch videos for all movies in parallel
    const videoResults = await Promise.allSettled(
      allMovies.map((movie) =>
        fetch(`${TMDB_BASE}/movie/${movie.id}/videos?api_key=${API_KEY}&language=en-US`)
          .then((r) => (r.ok ? r.json() : null))
          .then((data: TMDBVideosResponse | null) => ({
            movie,
            clips: data?.results?.filter(
              (v) => v.site === "YouTube" && CLIP_TYPES.includes(v.type),
            ) || [],
          })),
      ),
    );

    // Build clips from all results
    const allClips: unknown[] = [];
    for (const settled of videoResults) {
      if (settled.status !== "fulfilled") continue;
      const { movie, clips } = settled.value;
      for (const clip of clips.slice(0, 2)) {
        if (allClips.length >= CLIPS_PER_PAGE) break;
        allClips.push(buildClip(movie, clip.key, clip.name, clip.type));
      }
      if (allClips.length >= CLIPS_PER_PAGE) break;
    }

    // Shuffle so feed feels fresh
    for (let i = allClips.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allClips[i], allClips[j]] = [allClips[j], allClips[i]];
    }

    const result = allClips.slice(0, CLIPS_PER_PAGE);
    cacheSet(cacheKey, { clips: result, hasMore: true }, 600_000);

    return cachedJson(result, { meta: { seed, hasMore: true } }, 120);
  } catch {
    return cachedJson([]);
  }
}
