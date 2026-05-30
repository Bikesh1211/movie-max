import { db } from "@/lib/db";
import { movieQuotes, movies } from "@/lib/db/schema";
import { successResponse, errorResponse } from "@/lib/api/response";
import { eq, sql } from "drizzle-orm";
import type { MovieQuote } from "@/lib/types";

export async function GET() {
  try {
    const [row] = await db
      .select({
        id: movieQuotes.id,
        movieId: movieQuotes.movieId,
        quote: movieQuotes.quote,
        character: movieQuotes.character,
        actor: movieQuotes.actor,
        language: movieQuotes.language,
        createdAt: movieQuotes.createdAt,
        movieTitle: movies.title,
        moviePosterPath: movies.posterPath,
        movieReleaseDate: movies.releaseDate,
      })
      .from(movieQuotes)
      .innerJoin(movies, eq(movieQuotes.movieId, movies.id))
      .orderBy(sql`RANDOM()`)
      .limit(1);

    if (!row) {
      return errorResponse("No quotes found", 404);
    }

    const quote: MovieQuote = {
      id: row.id,
      movieId: row.movieId,
      quote: row.quote,
      character: row.character,
      actor: row.actor,
      movieTitle: row.movieTitle,
      moviePosterPath: row.moviePosterPath,
      movieReleaseDate: row.movieReleaseDate,
      createdAt: row.createdAt.toISOString(),
    };

    return successResponse(quote);
  } catch (e: unknown) {
    const cause = (e as Record<string, unknown>)?.cause as Record<string, unknown> | undefined;
    const dbMsg = cause?.message || (e instanceof Error ? e.message : "Unknown error");
    const code = cause?.code ? ` (${cause.code})` : "";
    console.error("[quotes-random] error:", dbMsg, code);
    return errorResponse(`${dbMsg}${code}`);
  }
}
