import "dotenv/config";

import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { sql } from "drizzle-orm";
import { movieQuotes, movies } from "../src/lib/db/schema";
import { createId } from "@paralleldrive/cuid2";

const connectionString = process.env.DATABASE_URL!;
const client = postgres(connectionString, { prepare: false });
const db = drizzle(client);

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

const VERCEL_API = "https://movie-quotes-api.vercel.app/api/v1/quotes";

interface VercelMovieEntry {
  id: number;
  title: string;
  year: string;
  quotes: string[];
  characters: string[];
}

interface TMDBResult {
  id: number;
  title: string;
  release_date: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  vote_average: number;
  genres: { id: number; name: string }[];
}

async function searchTMDB(title: string, year: string): Promise<TMDBResult | null> {
  if (!API_KEY) return null;
  try {
    const params = new URLSearchParams({
      api_key: API_KEY, query: title, language: "en-US", page: "1",
    });
    const res = await fetch(`${TMDB_BASE}/search/movie?${params}`);
    if (!res.ok) return null;
    const data = await res.json();
    const results: TMDBResult[] = data.results || [];

    if (results.length === 0) return null;

    const yearStr = year.trim();
    const exactYear = results.find(
      (r) => r.release_date && r.release_date.startsWith(yearStr),
    );
    if (exactYear) return exactYear;

    return results[0];
  } catch {
    return null;
  }
}

async function ensureMovieCached(detail: TMDBResult): Promise<void> {
  await db.insert(movies).values({
    id: detail.id,
    title: detail.title,
    overview: detail.overview,
    posterPath: detail.poster_path,
    backdropPath: detail.backdrop_path,
    releaseDate: detail.release_date,
    voteAverage: detail.vote_average,
    genres: detail.genres || [],
  }).onConflictDoNothing({ target: movies.id });
}

function parseQuoteCharacter(quote: string, knownCharacters: string[]): { quote: string; character: string | null } {
  const sorted = [...knownCharacters].sort((a, b) => b.length - a.length);
  for (const char of sorted) {
    const prefix = `${char}: `;
    if (quote.startsWith(prefix)) {
      return { quote: quote.slice(prefix.length), character: char };
    }
  }
  const colonIdx = quote.indexOf(": ");
  if (colonIdx > 0 && colonIdx < 60) {
    return { quote: quote.slice(colonIdx + 2), character: quote.slice(0, colonIdx) };
  }
  return { quote, character: null };
}

async function seed() {
  console.log("Fetching quotes from Vercel API...");
  const res = await fetch(VERCEL_API);
  if (!res.ok) {
    console.error("Failed to fetch Vercel API:", res.status);
    process.exit(1);
  }
  const body = await res.json();
  const entries: VercelMovieEntry[] = body.data;
  console.log(`Fetched ${entries.length} movie entries\n`);

  let totalQuotes = 0;
  let matched = 0;
  let skipped = 0;

  for (const entry of entries) {
    process.stdout.write(`  "${entry.title}" (${entry.year})... `);

    const tmdb = await searchTMDB(entry.title, entry.year);
    if (!tmdb) {
      console.log(`SKIP (no TMDB match)`);
      skipped += entry.quotes.length;
      continue;
    }

    await ensureMovieCached(tmdb);

    let inserted = 0;
    for (const rawQuote of entry.quotes) {
      const { quote, character } = parseQuoteCharacter(rawQuote, entry.characters);
      try {
        await db.insert(movieQuotes).values({
          id: createId(),
          movieId: tmdb.id,
          quote,
          character,
          sourceApi: "movie-quotes-api.vercel.app",
        });
        inserted++;
      } catch {
        skipped++;
      }
    }

    totalQuotes += inserted;
    console.log(`${inserted} quotes → TMDB ${tmdb.id} (${tmdb.title})`);
  }

  console.log(`\nDone! ${totalQuotes} quotes seeded from ${entries.length} movies (${skipped} skipped).`);
  process.exit(0);
}

seed();
