import { db } from "@/lib/db";
import { movies, userMovieEntries } from "@/lib/db/schema";
import { eq, and, ne, desc, sql, inArray } from "drizzle-orm";

const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

export interface NextWatchMovie {
  id: number;
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string;
  voteAverage: number;
  overview: string;
  genres: { id: number; name: string }[];
  genreOverlap: number;
  score: number;
  trailerKey: string | null;
}

export async function getNextWatchRecommendations(
  userId: string,
  sourceMovieId: number,
): Promise<NextWatchMovie[]> {
  const sourceMovie = await db
    .select()
    .from(movies)
    .where(eq(movies.id, sourceMovieId))
    .limit(1)
    .then((r) => r[0]);

  if (!sourceMovie) return [];

  const sourceGenreIds = new Set((sourceMovie.genres || []).map((g) => g.id));
  if (sourceGenreIds.size === 0) return [];

  const watchedIds = await db
    .select({ movieId: userMovieEntries.movieId })
    .from(userMovieEntries)
    .where(eq(userMovieEntries.userId, userId))
    .then((r) => new Set(r.map((e) => e.movieId)));

  const userRated = await db
    .select({ movieId: userMovieEntries.movieId, rating: userMovieEntries.rating })
    .from(userMovieEntries)
    .where(and(eq(userMovieEntries.userId, userId), sql`${userMovieEntries.rating} IS NOT NULL`))
    .then((r) => r.filter((e) => e.rating !== null));

  const preferredGenreIds = new Set<number>();
  const genreRatingSum = new Map<number, number>();
  const genreCount = new Map<number, number>();
  for (const entry of userRated) {
    if (!entry.rating) continue;
    const movie = await db
      .select({ genres: movies.genres })
      .from(movies)
      .where(eq(movies.id, entry.movieId))
      .limit(1)
      .then((r) => r[0]);
    if (!movie?.genres) continue;
    for (const g of movie.genres) {
      const current = genreRatingSum.get(g.id) || 0;
      genreRatingSum.set(g.id, current + entry.rating);
      genreCount.set(g.id, (genreCount.get(g.id) || 0) + 1);
      if (entry.rating >= 4) preferredGenreIds.add(g.id);
    }
  }

  const similarRes = await fetch(
    `${TMDB_BASE}/movie/${sourceMovieId}/similar?api_key=${TMDB_API_KEY}&language=en-US&page=1`,
  );
  const similarData = similarRes.ok ? await similarRes.json() : { results: [] };
  const similarCandidates: TMDBResult[] = (similarData.results || []).slice(0, 20);

  const genreRes = await fetch(
    `${TMDB_BASE}/discover/movie?api_key=${TMDB_API_KEY}&language=en-US&with_genres=${[...sourceGenreIds].slice(0, 3).join(",")}&sort_by=vote_average.desc&vote_count.gte=200&page=1`,
  );
  const genreData = genreRes.ok ? await genreRes.json() : { results: [] };
  const genreCandidates: TMDBResult[] = (genreData.results || []).slice(0, 20);

  const seen = new Set<number>();
  const candidates: TMDBResult[] = [];
  for (const m of [...similarCandidates, ...genreCandidates]) {
    if (!seen.has(m.id) && !watchedIds.has(m.id) && m.id !== sourceMovieId) {
      seen.add(m.id);
      candidates.push(m);
    }
  }

  const scored = await Promise.all(
    candidates.map(async (c) => {
      const cGenres = c.genre_ids || [];
      const overlap = cGenres.filter((g) => sourceGenreIds.has(g)).length;
      const preferredOverlap = cGenres.filter((g) => preferredGenreIds.has(g)).length;

      let personalScore = 0;
      for (const gId of cGenres) {
        const avgRating = genreRatingSum.get(gId)
          ? (genreRatingSum.get(gId)! / (genreCount.get(gId) || 1))
          : 0;
        personalScore += avgRating;
      }

      const trailerKey = await fetchTrailerKey(c.id);

      return {
        id: c.id,
        title: c.title,
        posterPath: c.poster_path,
        backdropPath: c.backdrop_path,
        releaseDate: c.release_date || "",
        voteAverage: c.vote_average || 0,
        overview: c.overview || "",
        genres: [] as { id: number; name: string }[],
        genreOverlap: overlap,
        score:
          overlap * 30 +
          preferredOverlap * 20 +
          (c.vote_average || 0) * 2 +
          personalScore * 3,
        trailerKey,
      };
    }),
  );

  scored.sort((a, b) => b.score - a.score);

  const top3 = scored.slice(0, 3);

  if (top3.length > 0) {
    const genreMap = await getGenreMap();
    for (const rec of top3) {
      const movieRow = await db
        .select()
        .from(movies)
        .where(eq(movies.id, rec.id))
        .limit(1)
        .then((r) => r[0]);
      if (movieRow?.genres) {
        rec.genres = movieRow.genres;
      } else {
        rec.genres = (await fetchGenreNames(rec.id, genreMap)) || [];
      }
    }
  }

  return top3;
}

interface TMDBResult {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  overview: string;
  genre_ids: number[];
}

async function fetchTrailerKey(movieId: number): Promise<string | null> {
  try {
    const res = await fetch(
      `${TMDB_BASE}/movie/${movieId}/videos?api_key=${TMDB_API_KEY}&language=en-US`,
    );
    if (!res.ok) return null;
    const data = await res.json();
    const trailer = (data.results || []).find(
      (v: any) => v.type === "Trailer" && v.site === "YouTube",
    );
    return trailer?.key || null;
  } catch {
    return null;
  }
}

async function getGenreMap(): Promise<Map<number, string>> {
  const map = new Map<number, string>();
  try {
    const res = await fetch(
      `${TMDB_BASE}/genre/movie/list?api_key=${TMDB_API_KEY}&language=en-US`,
    );
    if (res.ok) {
      const data = await res.json();
      for (const g of data.genres || []) {
        map.set(g.id, g.name);
      }
    }
  } catch {
    // silent
  }
  return map;
}

async function fetchGenreNames(
  movieId: number,
  genreMap: Map<number, string>,
): Promise<{ id: number; name: string }[] | null> {
  try {
    const res = await fetch(
      `${TMDB_BASE}/movie/${movieId}?api_key=${TMDB_API_KEY}&language=en-US`,
    );
    if (!res.ok) return null;
    const data = await res.json();
    return (data.genres || []).map((g: any) => ({ id: g.id, name: g.name }));
  } catch {
    return null;
  }
}
