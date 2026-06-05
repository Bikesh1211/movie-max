import { db } from "@/lib/db";
import { userPredictions, moviePredictions, users } from "@/lib/db/schema";
import { successResponse } from "@/lib/api/response";
import { eq, and, desc, sql } from "drizzle-orm";

export async function GET() {
  const rows = await db
    .select({
      userId: users.id,
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
      totalScore: sql<number>`COALESCE(SUM(${userPredictions.totalScore}), 0)`,
      predictionCount: sql<number>`COUNT(${userPredictions.id})`,
    })
    .from(userPredictions)
    .innerJoin(
      moviePredictions,
      eq(userPredictions.predictionId, moviePredictions.id),
    )
    .innerJoin(users, eq(userPredictions.userId, users.id))
    .where(
      and(
        eq(moviePredictions.status, "results"),
        sql`${userPredictions.totalScore} IS NOT NULL`,
      ),
    )
    .groupBy(users.id, users.username, users.displayName, users.avatarUrl)
    .orderBy(desc(sql<number>`COALESCE(SUM(${userPredictions.totalScore}), 0)`))
    .limit(50);

  return successResponse(rows);
}
