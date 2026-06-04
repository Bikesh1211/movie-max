import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import {
  moviePredictions,
  userPredictions,
} from "@/lib/db/schema";
import {
  successResponse,
  errorResponse,
  badRequest,
  notFound,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, and } from "drizzle-orm";

function computeScore(
  predicted: number | null | undefined,
  actual: number | null | undefined,
  type: "imdb" | "rt" | "box_office",
): number | null {
  if (predicted == null || actual == null || actual === 0) return null;

  const diff = Math.abs(predicted - actual);

  switch (type) {
    case "imdb":
      return Math.max(0, 100 - diff * 10);
    case "rt":
      return Math.max(0, 100 - diff);
    case "box_office": {
      const pct = (diff / actual) * 100;
      return Math.max(0, 100 - pct);
    }
  }
}

export async function PATCH(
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

  const body = await request.json();
  const {
    actualImdb,
    actualRt,
    actualBoxOffice,
  } = body as {
    actualImdb?: number;
    actualRt?: number;
    actualBoxOffice?: number;
  };

  if (
    actualImdb !== undefined &&
    (typeof actualImdb !== "number" || actualImdb < 0 || actualImdb > 10)
  ) {
    return badRequest("IMDb score must be between 0 and 10");
  }
  if (
    actualRt !== undefined &&
    (typeof actualRt !== "number" || actualRt < 0 || actualRt > 100)
  ) {
    return badRequest("RT score must be between 0 and 100");
  }
  if (
    actualBoxOffice !== undefined &&
    (typeof actualBoxOffice !== "number" || actualBoxOffice < 0)
  ) {
    return badRequest("Box office must be a positive number");
  }

  const finalImdb = actualImdb ?? prediction.actualImdb;
  const finalRt = actualRt ?? prediction.actualRt;
  const finalBoxOffice = actualBoxOffice ?? prediction.actualBoxOffice;

  await db
    .update(moviePredictions)
    .set({
      actualImdb: finalImdb,
      actualRt: finalRt,
      actualBoxOffice: finalBoxOffice,
      status: "results",
      resultsAt: new Date(),
    })
    .where(eq(moviePredictions.id, id));

  // Score all user predictions
  const allUserPreds = await db
    .select()
    .from(userPredictions)
    .where(eq(userPredictions.predictionId, id));

  for (const up of allUserPreds) {
    const imdbScore = computeScore(up.predictedImdb, finalImdb, "imdb");
    const rtScore = computeScore(up.predictedRt, finalRt, "rt");
    const boScore = computeScore(
      up.predictedBoxOffice,
      finalBoxOffice,
      "box_office",
    );

    const scored = [imdbScore, rtScore, boScore].filter(
      (s): s is number => s !== null,
    );
    const totalScore =
      scored.length > 0
        ? scored.reduce((a, b) => a + b, 0) / scored.length
        : null;

    await db
      .update(userPredictions)
      .set({ totalScore })
      .where(eq(userPredictions.id, up.id));
  }

  return successResponse({ ok: true });
}
