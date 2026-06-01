import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import {
  getContentBasedRecommendation,
  getFallbackRecommendation,
} from "@/lib/recommendations/content-based-engine";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const typeParam = searchParams.get("type") || "any";
  const genre = searchParams.get("genre");

  const type =
    typeParam === "any" || typeParam === "movie" || typeParam === "tv"
      ? typeParam
      : "any";

  const userId = await requireAuth();

  if (userId) {
    const result = await getContentBasedRecommendation(userId, { type, genre });
    if (result) {
      return successResponse(result, { algorithm: result.algorithm });
    }
  }

  const fallback = await getFallbackRecommendation({ type, genre });
  if (fallback) {
    return successResponse(fallback, { algorithm: fallback.algorithm });
  }

  return errorResponse("Couldn't find a recommendation. Try different filters.");
}
