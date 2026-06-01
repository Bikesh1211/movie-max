import { db } from "@/lib/db";
import { movies, userMovieEntries } from "@/lib/db/schema";
import { eq, and, sql, inArray } from "drizzle-orm";
import { tmdbFetch, tmdbUrl } from "@/lib/tmdb/fetch";

export interface ContentBasedResult {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  vote_average: number;
  year: string;
  genre_ids: number[];
  type: "movie" | "tv";
  algorithm: AlgorithmMetadata;
}

export interface AlgorithmMetadata {
  name: "Content-Based Filtering";
  totalScore: number;
  genreMatchScore: number;
  ratingScore: number;
  popularityScore: number;
  explanation: string;
  candidatesConsidered: number;
  basedOn: {
    watchedCount: number;
    topGenres: string[];
  };
}

interface TasteProfile {
  preferredGenreIds: Set<number>;
  genreWeights: Map<number, number>;
  watchedIds: Set<number>;
  topGenres: { id: number; name: string }[];
  watchedCount: number;
}

interface Candidate {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  genre_ids: number[];
  release_date: string;
  media_type: "movie" | "tv";
}

const GENRE_NAMES: Record<number, string> = {
  28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy",
  80: "Crime", 99: "Documentary", 18: "Drama", 10751: "Family",
  14: "Fantasy", 36: "History", 27: "Horror", 10402: "Music",
  9648: "Mystery", 10749: "Romance", 878: "Sci-Fi", 10770: "TV Movie",
  53: "Thriller", 10752: "War", 37: "Western",
  10759: "Action & Adventure", 10762: "Kids", 10763: "News",
  10764: "Reality", 10765: "Sci-Fi & Fantasy", 10766: "Soap",
  10767: "Talk", 10768: "War & Politics",
};

export async function getContentBasedRecommendation(
  userId: string,
  filters?: {
    type?: "movie" | "tv" | "any";
    genre?: string | null;
  },
): Promise<ContentBasedResult | null> {
  const profile = await buildTasteProfile(userId);

  const candidates = await fetchCandidates(profile, filters);

  if (candidates.length === 0) return null;

  const scored = scoreCandidates(candidates, profile);
  if (scored.length === 0) return null;

  const best = scored[0];

  const topGenreNames = profile.topGenres
    .slice(0, 3)
    .map((g) => g.name);

  return {
    id: best.id,
    title: best.title,
    poster_path: best.poster_path,
    backdrop_path: best.backdrop_path,
    overview: best.overview,
    vote_average: best.vote_average,
    year: (best.release_date || "").slice(0, 4),
    genre_ids: best.genre_ids,
    type: best.media_type,
    algorithm: {
      name: "Content-Based Filtering",
      totalScore: Math.round(best._score * 100) / 100,
      genreMatchScore: Math.round(best._genreScore * 100) / 100,
      ratingScore: Math.round(best._ratingScore * 100) / 100,
      popularityScore: Math.round(best._popularityScore * 100) / 100,
      explanation: buildExplanation(best, profile),
      candidatesConsidered: candidates.length,
      basedOn: {
        watchedCount: profile.watchedCount,
        topGenres: topGenreNames,
      },
    },
  };
}

async function buildTasteProfile(userId: string): Promise<TasteProfile> {
  const entries = await db
    .select({
      movieId: userMovieEntries.movieId,
      rating: userMovieEntries.rating,
    })
    .from(userMovieEntries)
    .where(
      and(
        eq(userMovieEntries.userId, userId),
        eq(userMovieEntries.status, "watched"),
        sql`${userMovieEntries.rating} IS NOT NULL`,
      ),
    );

  const watchedIds = new Set<number>();
  const preferredGenreIds = new Set<number>();
  const genreWeights = new Map<number, number>();
  const genreCounts = new Map<number, number>();
  const genreNameMap = new Map<number, string>();

  if (entries.length === 0) {
    return {
      preferredGenreIds,
      genreWeights,
      watchedIds,
      topGenres: [],
      watchedCount: 0,
    };
  }

  const movieIds = entries.map((e) => e.movieId);
  const movieRows = await db
    .select({ id: movies.id, genres: movies.genres })
    .from(movies)
    .where(inArray(movies.id, movieIds));

  const movieGenres = new Map<number, { id: number; name: string }[]>();
  for (const row of movieRows) {
    if (row.genres) {
      movieGenres.set(row.id, row.genres as { id: number; name: string }[]);
    }
  }

  for (const entry of entries) {
    watchedIds.add(entry.movieId);
    const genres = movieGenres.get(entry.movieId) || [];
    const rating = entry.rating as number;

    if (rating >= 4) {
      for (const g of genres) {
        preferredGenreIds.add(g.id);
        genreNameMap.set(g.id, g.name);
      }
    }

    for (const g of genres) {
      const current = genreWeights.get(g.id) || 0;
      genreWeights.set(g.id, current + rating);
      genreCounts.set(g.id, (genreCounts.get(g.id) || 0) + 1);
      genreNameMap.set(g.id, g.name);
    }
  }

  for (const [id, sum] of genreWeights) {
    const count = genreCounts.get(id) || 1;
    genreWeights.set(id, sum / count);
  }

  const topGenres = [...genreWeights.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([id]) => ({
      id,
      name: genreNameMap.get(id) || GENRE_NAMES[id] || "Unknown",
    }));

  return {
    preferredGenreIds,
    genreWeights,
    watchedIds,
    topGenres,
    watchedCount: entries.length,
  };
}

async function fetchCandidates(
  profile: TasteProfile,
  filters?: { type?: "movie" | "tv" | "any"; genre?: string | null },
): Promise<Candidate[]> {
  const seen = new Set<number>();
  const candidates: Candidate[] = [];

  const mediaTypes: ("movie" | "tv")[] =
    !filters?.type || filters.type === "any"
      ? ["movie", "tv"]
      : [filters.type];

  for (const mediaType of mediaTypes) {
    const useGenreFilter = profile.preferredGenreIds.size > 0
      ? [...profile.preferredGenreIds].slice(0, 3).join(",")
      : filters?.genre || undefined;

    const genreEndpoint =
      mediaType === "tv" ? "discover/tv" : "discover/movie";

    const baseParams: Record<string, string> = {
      language: "en-US",
      sort_by: "vote_average.desc",
      "vote_count.gte": "100",
    };
    if (useGenreFilter) baseParams.with_genres = useGenreFilter;

    for (const page of [1, 2]) {
      const pageParams = { ...baseParams, page: String(page) };
      try {
        const res = await tmdbFetch(genreEndpoint, pageParams, { retries: 1 });
        if (res.ok) {
          const data = await res.json();
          for (const item of data.results || []) {
            if (!seen.has(item.id) && !profile.watchedIds.has(item.id)) {
              seen.add(item.id);
              candidates.push({
                id: item.id,
                title: item.title || item.name || "Unknown",
                poster_path: item.poster_path,
                backdrop_path: item.backdrop_path,
                overview: item.overview || "",
                vote_average: item.vote_average || 0,
                vote_count: item.vote_count || 0,
                popularity: item.popularity || 0,
                genre_ids: item.genre_ids || [],
                release_date: item.release_date || item.first_air_date || "",
                media_type: mediaType,
              });
            }
          }
        }
      } catch {
        continue;
      }
    }

    const trendingEndpoint = `trending/${mediaType === "tv" ? "tv" : "movie"}/week`;
    try {
      const res = await tmdbFetch(trendingEndpoint, { language: "en-US", page: "1" }, { retries: 1 });
      if (res.ok) {
        const data = await res.json();
        for (const item of data.results || []) {
          if (!seen.has(item.id) && !profile.watchedIds.has(item.id)) {
            seen.add(item.id);
            candidates.push({
              id: item.id,
              title: item.title || item.name || "Unknown",
              poster_path: item.poster_path,
              backdrop_path: item.backdrop_path,
              overview: item.overview || "",
              vote_average: item.vote_average || 0,
              vote_count: item.vote_count || 0,
              popularity: item.popularity || 0,
              genre_ids: item.genre_ids || [],
              release_date: item.release_date || item.first_air_date || "",
              media_type: mediaType,
            });
          }
        }
      }
    } catch {
      continue;
    }
  }

  if (filters?.genre) {
    const filterGenreIds = filters.genre.split(",").map(Number);
    return candidates.filter((c) =>
      c.genre_ids.some((g) => filterGenreIds.includes(g)),
    );
  }

  return candidates;
}

interface ScoredCandidate extends Candidate {
  _score: number;
  _genreScore: number;
  _ratingScore: number;
  _popularityScore: number;
}

function scoreCandidates(
  candidates: Candidate[],
  profile: TasteProfile,
): ScoredCandidate[] {
  const maxPopularity = Math.max(...candidates.map((c) => c.popularity), 1);

  const scored: ScoredCandidate[] = candidates.map((c) => {
    const candidateGenreIds = new Set(c.genre_ids);

    let genreOverlap = 0;
    if (candidateGenreIds.size > 0 && profile.preferredGenreIds.size > 0) {
      let matchCount = 0;
      for (const gId of candidateGenreIds) {
        if (profile.preferredGenreIds.has(gId)) matchCount++;
      }
      genreOverlap = (matchCount / candidateGenreIds.size) * 100;
    }

    const ratingScore = Math.min((c.vote_average / 10) * 100, 100);

    const popularityScore = (c.popularity / maxPopularity) * 100;

    const totalScore =
      0.50 * genreOverlap +
      0.30 * ratingScore +
      0.20 * popularityScore;

    return {
      ...c,
      _score: totalScore,
      _genreScore: genreOverlap,
      _ratingScore: ratingScore,
      _popularityScore: popularityScore,
    };
  });

  scored.sort((a, b) => b._score - a._score);
  return scored;
}

function buildExplanation(
  best: ScoredCandidate,
  profile: TasteProfile,
): string {
  const matchingGenres = best.genre_ids
    .filter((g) => profile.preferredGenreIds.has(g))
    .map((g) => GENRE_NAMES[g] || "Unknown");

  if (matchingGenres.length > 0) {
    return `Matches your taste in ${matchingGenres.slice(0, 3).join(", ")}`;
  }

  if (profile.topGenres.length > 0) {
    return `Based on your interest in ${profile.topGenres.slice(0, 2).map((g) => g.name).join(", ")}`;
  }

  return "Trending this week";
}

export async function getFallbackRecommendation(
  filters?: { type?: "movie" | "tv" | "any"; genre?: string | null },
): Promise<ContentBasedResult | null> {
  const typeParam = filters?.type || "any";
  const mediaType: "movie" | "tv" =
    typeParam === "any" ? (Math.random() > 0.5 ? "movie" : "tv") : typeParam;

  const endpoint = mediaType === "tv" ? "discover/tv" : "discover/movie";
  const baseParams: Record<string, string> = {
    language: "en-US",
    sort_by: "popularity.desc",
    "vote_count.gte": "50",
  };
  if (filters?.genre) baseParams.with_genres = filters.genre;

  for (let attempt = 0; attempt < 5; attempt++) {
    const pageParams = { ...baseParams, page: String(Math.floor(Math.random() * 500) + 1) };
    try {
      const res = await tmdbFetch(endpoint, pageParams, { revalidate: 300, retries: 1 });
      if (!res.ok) continue;
      const data = await res.json();
      const results: Record<string, unknown>[] = data.results || [];
      if (results.length === 0) continue;

      const item = results[Math.floor(Math.random() * results.length)];
      return {
        id: item.id as number,
        title: (item.title as string) || (item.name as string) || "Unknown",
        poster_path: item.poster_path as string | null,
        backdrop_path: item.backdrop_path as string | null,
        overview: (item.overview as string) || "",
        vote_average: (item.vote_average as number) || 0,
        year: ((item.release_date as string) || (item.first_air_date as string) || "").slice(0, 4),
        genre_ids: (item.genre_ids as number[]) || [],
        type: mediaType,
        algorithm: {
          name: "Content-Based Filtering",
          totalScore: 0,
          genreMatchScore: 0,
          ratingScore: 0,
          popularityScore: 0,
          explanation: "Trending this week",
          candidatesConsidered: results.length,
          basedOn: { watchedCount: 0, topGenres: [] },
        },
      };
    } catch {
      continue;
    }
  }

  return null;
}
