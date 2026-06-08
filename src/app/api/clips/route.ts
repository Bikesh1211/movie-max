import { NextRequest } from "next/server";
import { cachedJson } from "@/lib/api/cached-response";
import { cacheGet, cacheSet } from "@/lib/cache";

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;
const PER_PAGE = 15;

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
}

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
    voteAverage: movie.vote_average,
    releaseDate: movie.release_date || null,
    genreIds: movie.genre_ids || [],
  };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const seed = Math.min(Math.max(0, Number(searchParams.get("seed")) || 0), 99);

  const cacheKey = `clips:v2:${page}:${seed}`;
  const cached = cacheGet<{ clips: unknown[]; hasMore: boolean }>(cacheKey);
  if (cached) {
    return cachedJson(cached.clips, { meta: { page, seed, hasMore: cached.hasMore } }, 120);
  }

  try {
    const today = new Date().toISOString().slice(0, 10);
    const totalMoviePages = 5;
    const offset = (page - 1) * 2;

    const moviePromises = Array.from({ length: totalMoviePages }, (_, i) => {
      const tmdbPage = offset + i + 1;
      const url = `${TMDB_BASE}/discover/movie?api_key=${API_KEY}&language=en-US&sort_by=popularity.desc&include_adult=false&primary_release_date.lte=${today}&vote_count.gte=100&page=${tmdbPage}`;
      return fetch(url).then((r) => (r.ok ? r.json() : null));
    });

    const pages = await Promise.all(moviePromises);
    const allMovies: TMDBMovie[] = [];
    for (const p of pages) {
      if (p?.results) allMovies.push(...p.results);
    }

    if (allMovies.length === 0) return cachedJson([]);

    const videoResults = await Promise.allSettled(
      allMovies.map((movie) =>
        fetch(`${TMDB_BASE}/movie/${movie.id}/videos?api_key=${API_KEY}&language=en-US`)
          .then((r) => (r.ok ? r.json() : null))
          .then((data: TMDBVideosResponse | null) => ({
            movie,
            videos: data?.results?.filter((v) => v.site === "YouTube") || [],
          })),
      ),
    );

    const allClips: unknown[] = [];
    for (const settled of videoResults) {
      if (settled.status !== "fulfilled") continue;
      const { movie, videos } = settled.value;
      for (const video of videos) {
        allClips.push(buildClip(movie, video.key, video.name, video.type));
      }
    }

    for (let i = allClips.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allClips[i], allClips[j]] = [allClips[j], allClips[i]];
    }

    const result = allClips.slice(0, PER_PAGE);
    const hasMore = allClips.length > PER_PAGE;
    cacheSet(cacheKey, { clips: result, hasMore }, 300_000);

    return cachedJson(result, { meta: { page, seed, hasMore } }, 120);
  } catch {
    return cachedJson([]);
  }
}
