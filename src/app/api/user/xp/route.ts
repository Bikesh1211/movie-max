import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { userStats } from "@/lib/db/schema";
import { successResponse, unauthorized } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq } from "drizzle-orm";
import { getXpProgress, ensureUserStats } from "@/lib/xp";

export async function GET(_request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  await ensureUserStats(userId);

  const stats = await db
    .select()
    .from(userStats)
    .where(eq(userStats.userId, userId))
    .limit(1)
    .then((r) => r[0]);

  if (!stats) {
    return successResponse({
      totalXp: 0,
      level: 1,
      title: "New Viewer",
      currentLevelXp: 50,
      nextLevelXp: 200,
      progress: 0,
      moviesWatched: 0,
      reviewsCount: 0,
      commentsCount: 0,
      likesReceived: 0,
    });
  }

  const progress = getXpProgress(stats.totalXp);

  return successResponse({
    totalXp: stats.totalXp,
    level: stats.currentLevel,
    title: progress.title,
    currentLevelXp: progress.currentLevelXp,
    nextLevelXp: progress.nextLevelXp,
    progress: Math.round(progress.progress),
    moviesWatched: stats.moviesWatched,
    reviewsCount: stats.reviewsCount,
    commentsCount: stats.commentsCount,
    likesReceived: stats.likesReceived,
  });
}
