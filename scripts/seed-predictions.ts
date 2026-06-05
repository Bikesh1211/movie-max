import "dotenv/config";

import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { sql } from "drizzle-orm";
import { movies, moviePredictions } from "../src/lib/db/schema";
import { createId } from "@paralleldrive/cuid2";

const connectionString = process.env.DATABASE_URL!;
const client = postgres(connectionString, { prepare: false });
const db = drizzle(client);

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

interface TMDBUpcomingItem {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  genre_ids: number[];
}

interface TMDBDetail {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  runtime: number;
  vote_average: number;
  genres: { id: number; name: string }[];
}

async function fetchFromTMDB<T>(
  endpoint: string,
  extraParams: Record<string, string> = {},
): Promise<T> {
  const params = new URLSearchParams({
    api_key: API_KEY!,
    language: "en-US",
    ...extraParams,
  });
  const res = await fetch(`${TMDB_BASE}/${endpoint}?${params}`);
  if (!res.ok) throw new Error(`TMDB error: ${res.status}`);
  return res.json();
}

async function seed() {
  console.log("Fetching upcoming movies from TMDB...");

  const listData = await fetchFromTMDB<{ results: TMDBUpcomingItem[] }>(
    "movie/upcoming",
    { page: "1" },
  );
  const now = new Date();

  const upcoming = (listData.results || [])
    .filter((m) => m.release_date && new Date(m.release_date) > now)
    .sort(
      (a, b) =>
        new Date(a.release_date).getTime() -
        new Date(b.release_date).getTime(),
    )
    .slice(0, 10);

  console.log(`Found ${upcoming.length} upcoming movies\n`);

  let created = 0;
  let skipped = 0;

  for (const movie of upcoming) {
    process.stdout.write(`  "${movie.title}" (${movie.release_date})... `);

    const existing = await db
      .select({ id: moviePredictions.id })
      .from(moviePredictions)
      .where(sql`${moviePredictions.movieId} = ${movie.id}`)
      .limit(1)
      .then((r) => r[0]);

    if (existing) {
      console.log(`SKIP (prediction exists)`);
      skipped++;
      continue;
    }

    let detail: TMDBDetail;
    try {
      detail = await fetchFromTMDB<TMDBDetail>(`movie/${movie.id}`);
    } catch {
      console.log(`SKIP (detail fetch failed)`);
      skipped++;
      continue;
    }

    await db
      .insert(movies)
      .values({
        id: detail.id,
        title: detail.title,
        overview: detail.overview,
        posterPath: detail.poster_path,
        backdropPath: detail.backdrop_path,
        releaseDate: detail.release_date,
        voteAverage: detail.vote_average,
        runtime: detail.runtime,
        genres: detail.genres || [],
      })
      .onConflictDoNothing({ target: movies.id });

    const releaseDate = new Date(detail.release_date);
    const opensAt = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const closesAt = new Date(releaseDate.getTime() - 24 * 60 * 60 * 1000);

    await db
      .insert(moviePredictions)
      .values({
        id: createId(),
        movieId: detail.id,
        opensAt,
        closesAt,
        status: "open",
      });

    console.log(
      `✓ closes ${closesAt.toISOString().split("T")[0]}`,
    );
    created++;
  }

  console.log(
    `\nDone! Created ${created} predictions (${skipped} skipped).`,
  );
  process.exit(0);
}

seed();
