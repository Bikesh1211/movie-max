import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { battles, battleMatchups, battleVotes, notifications, users } from "@/lib/db/schema";
import {
  successResponse,
  badRequest,
  unauthorized,
  notFound,
  conflict,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, and, sql } from "drizzle-orm";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { id: battleId } = await params;
  const body = await request.json();
  const { matchupId, chosenMovieId } = body;

  if (!matchupId || !chosenMovieId) {
    return badRequest("matchupId and chosenMovieId are required");
  }

  const matchup = await db
    .select({
      id: battleMatchups.id,
      battleId: battleMatchups.battleId,
      movieAId: battleMatchups.movieAId,
      movieBId: battleMatchups.movieBId,
    })
    .from(battleMatchups)
    .where(eq(battleMatchups.id, matchupId))
    .limit(1)
    .then((r) => r[0]);

  if (!matchup) return notFound("Matchup not found");
  if (matchup.battleId !== battleId) return badRequest("Matchup does not belong to this battle");

  if (chosenMovieId !== matchup.movieAId && chosenMovieId !== matchup.movieBId) {
    return badRequest("chosenMovieId must be one of the matchup movies");
  }

  const battle = await db
    .select({
      id: battles.id,
      expiresAt: battles.expiresAt,
      manuallyClosedAt: battles.manuallyClosedAt,
    })
    .from(battles)
    .where(eq(battles.id, battleId))
    .limit(1)
    .then((r) => r[0]);

  if (!battle) return notFound("Battle not found");

  const now = new Date();
  const isExpired = !!(battle.expiresAt && new Date(battle.expiresAt) < now) || !!battle.manuallyClosedAt;
  if (isExpired) return badRequest("This battle is closed");

  const existing = await db
    .select()
    .from(battleVotes)
    .where(and(eq(battleVotes.userId, userId), eq(battleVotes.matchupId, matchupId)))
    .limit(1);

  if (existing.length > 0) return conflict("You already voted on this matchup");

  await db.insert(battleVotes).values({ matchupId, userId, chosenMovieId });

  const battleCreator = await db
    .select({ userId: battles.userId, title: battles.title })
    .from(battles)
    .where(eq(battles.id, battleId))
    .limit(1)
    .then((r) => r[0]);

  if (battleCreator && battleCreator.userId !== userId) {
    const voter = await db
      .select({ displayName: users.displayName })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1)
      .then((r) => r[0]);

    const recentNotification = await db
      .select()
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, battleCreator.userId),
          eq(notifications.senderId, userId),
          eq(notifications.type, "battle_vote"),
          sql`${notifications.createdAt} >= ${new Date(Date.now() - 24 * 60 * 60 * 1000)}`,
        ),
      )
      .limit(1);

    if (recentNotification.length === 0) {
      await db.insert(notifications).values({
        userId: battleCreator.userId,
        senderId: userId,
        type: "battle_vote",
        title: "New vote on your battle",
        message: `${voter?.displayName || "Someone"} voted in "${battleCreator.title}"`,
        link: `/battles/${battleId}`,
      });
    }
  }

  return successResponse({ voted: true, chosenMovieId });
}
