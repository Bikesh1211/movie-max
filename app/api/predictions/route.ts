import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { moviePredictions, userPredictions, movies } from "@/lib/db/schema";
import { successResponse, errorResponse } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, and, desc, lte, gte, sql } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return errorResponse("Unauthorized", 401);

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");

  const now = new Date();

  const conditions = [];
  if (status === "open") {
    conditions.push(lte(moviePredictions.opensAt, now));
    conditions.push(gte(moviePredictions.closesAt, now));
  } else if (status === "closed") {
    conditions.push(lte(moviePredictions.closesAt, now));
    conditions.push(sql`${moviePredictions.status} = 'closed'`);
  } else if (status === "results") {
    conditions.push(eq(moviePredictions.status, "results"));
  }

  const rows = await db
    .select({
      id: moviePredictions.id,
      movieId: moviePredictions.movieId,
      movieTitle: movies.title,
      moviePoster: movies.posterPath,
      releaseDate: movies.releaseDate,
      opensAt: moviePredictions.opensAt,
      closesAt: moviePredictions.closesAt,
      resultsAt: moviePredictions.resultsAt,
      status: moviePredictions.status,
      actualImdb: moviePredictions.actualImdb,
      actualRt: moviePredictions.actualRt,
      actualBoxOffice: moviePredictions.actualBoxOffice,
      userPredictionId: userPredictions.id,
      userScore: userPredictions.totalScore,
    })
    .from(moviePredictions)
    .innerJoin(movies, eq(moviePredictions.movieId, movies.id))
    .leftJoin(
      userPredictions,
      and(
        eq(userPredictions.predictionId, moviePredictions.id),
        eq(userPredictions.userId, userId),
      ),
    )
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(moviePredictions.closesAt));

  return successResponse(rows);
}
