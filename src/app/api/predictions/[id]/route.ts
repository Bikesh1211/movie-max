import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { moviePredictions, userPredictions, movies } from "@/lib/db/schema";
import {
  successResponse,
  errorResponse,
  badRequest,
  notFound,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, and } from "drizzle-orm";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const userId = await requireAuth();
  if (!userId) return errorResponse("Unauthorized", 401);

  const { id } = await params;

  const prediction = await db
    .select({
      id: moviePredictions.id,
      movieId: moviePredictions.movieId,
      movieTitle: movies.title,
      moviePoster: movies.posterPath,
      movieBackdrop: movies.backdropPath,
      releaseDate: movies.releaseDate,
      overview: movies.overview,
      runtime: movies.runtime,
      opensAt: moviePredictions.opensAt,
      closesAt: moviePredictions.closesAt,
      resultsAt: moviePredictions.resultsAt,
      status: moviePredictions.status,
      actualImdb: moviePredictions.actualImdb,
      actualRt: moviePredictions.actualRt,
      actualBoxOffice: moviePredictions.actualBoxOffice,
    })
    .from(moviePredictions)
    .innerJoin(movies, eq(moviePredictions.movieId, movies.id))
    .where(eq(moviePredictions.id, id))
    .limit(1)
    .then((r) => r[0] || null);

  if (!prediction) return notFound("Prediction not found");

  const myPrediction = await db
    .select()
    .from(userPredictions)
    .where(
      and(
        eq(userPredictions.predictionId, id),
        eq(userPredictions.userId, userId),
      ),
    )
    .limit(1)
    .then((r) => r[0] || null);

  return successResponse({
    ...prediction,
    myPrediction: myPrediction
      ? {
          id: myPrediction.id,
          predictedImdb: myPrediction.predictedImdb,
          predictedRt: myPrediction.predictedRt,
          predictedBoxOffice: myPrediction.predictedBoxOffice,
          totalScore: myPrediction.totalScore,
        }
      : null,
  });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const userId = await requireAuth();
  if (!userId) return errorResponse("Unauthorized", 401);

  const { id } = await params;

  const prediction = await db
    .select()
    .from(moviePredictions)
    .where(eq(moviePredictions.id, id))
    .limit(1)
    .then((r) => r[0] || null);

  if (!prediction) return notFound("Prediction not found");

  const now = new Date();
  if (now < prediction.opensAt) {
    return badRequest("Predictions are not open yet");
  }
  if (now > prediction.closesAt) {
    return badRequest("Predictions are closed for this movie");
  }

  const body = await request.json();
  const { predictedImdb, predictedRt, predictedBoxOffice } = body as {
    predictedImdb?: number;
    predictedRt?: number;
    predictedBoxOffice?: number;
  };

  if (
    predictedImdb !== undefined &&
    (typeof predictedImdb !== "number" || predictedImdb < 0 || predictedImdb > 10)
  ) {
    return badRequest("IMDb score must be between 0 and 10");
  }
  if (
    predictedRt !== undefined &&
    (typeof predictedRt !== "number" || predictedRt < 0 || predictedRt > 100)
  ) {
    return badRequest("RT score must be between 0 and 100");
  }
  if (
    predictedBoxOffice !== undefined &&
    (typeof predictedBoxOffice !== "number" || predictedBoxOffice < 0)
  ) {
    return badRequest("Box office must be a positive number");
  }

  const existing = await db
    .select()
    .from(userPredictions)
    .where(
      and(
        eq(userPredictions.predictionId, id),
        eq(userPredictions.userId, userId),
      ),
    )
    .limit(1)
    .then((r) => r[0] || null);

  if (existing) {
    const [updated] = await db
      .update(userPredictions)
      .set({
        predictedImdb: predictedImdb ?? existing.predictedImdb,
        predictedRt: predictedRt ?? existing.predictedRt,
        predictedBoxOffice: predictedBoxOffice ?? existing.predictedBoxOffice,
      })
      .where(eq(userPredictions.id, existing.id))
      .returning();

    return successResponse(updated);
  }

  const [created] = await db
    .insert(userPredictions)
    .values({
      predictionId: id,
      userId,
      predictedImdb: predictedImdb ?? null,
      predictedRt: predictedRt ?? null,
      predictedBoxOffice: predictedBoxOffice ?? null,
    })
    .returning();

  return successResponse(created);
}
