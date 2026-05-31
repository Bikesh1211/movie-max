import { NextRequest } from "next/server";
import { successResponse, unauthorized, badRequest } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { getNextWatchRecommendations } from "@/lib/next-watch/engine";

export async function POST(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const body = await request.json();
  const { movieId } = body as { movieId?: number };

  if (!movieId || isNaN(Number(movieId))) {
    return badRequest("movieId is required and must be a number");
  }

  const recommendations = await getNextWatchRecommendations(userId, Number(movieId));

  return successResponse(recommendations);
}
