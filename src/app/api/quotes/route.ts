import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { movieQuotes, movies } from "@/lib/db/schema";
import { successResponse, badRequest, errorResponse } from "@/lib/api/response";
import { eq, ilike, sql } from "drizzle-orm";
import type { MovieQuote } from "@/lib/types";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const title = searchParams.get("title");
    const keyword = searchParams.get("keyword");
    const limit = Math.min(Number(searchParams.get("limit")) || 20, 50);
    const offset = Math.max(Number(searchParams.get("offset")) || 0, 0);

    const conditions: ReturnType<typeof sql>[] = [];

    if (title) {
      conditions.push(ilike(movies.title, `%${title}%`));
    }

    if (keyword) {
      conditions.push(ilike(movieQuotes.quote, `%${keyword}%`));
    }

    if (!title && !keyword) {
      return badRequest("Provide at least one of: title, keyword");
    }

    const whereClause = conditions.length > 0
      ? conditions.length === 1
        ? conditions[0]
        : sql`${conditions[0]} AND ${conditions[1]}`
      : sql`1=1`;

    const rows = await db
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
      .where(whereClause)
      .limit(limit)
      .offset(offset);

    const quotes: MovieQuote[] = rows.map((r) => ({
      id: r.id,
      movieId: r.movieId,
      quote: r.quote,
      character: r.character,
      actor: r.actor,
      movieTitle: r.movieTitle,
      moviePosterPath: r.moviePosterPath,
      movieReleaseDate: r.movieReleaseDate,
      createdAt: r.createdAt.toISOString(),
    }));

    return successResponse(quotes);
  } catch (e: unknown) {
    const cause = (e as Record<string, unknown>)?.cause as Record<string, unknown> | undefined;
    const dbMsg = cause?.message || (e instanceof Error ? e.message : "Unknown error");
    const code = cause?.code ? ` (${cause.code})` : "";
    console.error("[quotes-get] error:", dbMsg, code);
    return errorResponse(`${dbMsg}${code}`);
  }
}
