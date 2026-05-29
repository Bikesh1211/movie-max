import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { battles, battleMatchups, battleVotes, users, movies } from "@/lib/db/schema";
import {
  successResponse,
  badRequest,
  unauthorized,
  notFound,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, sql, and, inArray } from "drizzle-orm";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { id } = await params;

  const battle = await db
    .select({
      id: battles.id,
      title: battles.title,
      description: battles.description,
      userId: battles.userId,
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
      createdAt: battles.createdAt,
      expiresAt: battles.expiresAt,
      manuallyClosedAt: battles.manuallyClosedAt,
    })
    .from(battles)
    .innerJoin(users, eq(battles.userId, users.id))
    .where(eq(battles.id, id))
    .limit(1)
    .then((r) => r[0]);

  if (!battle) return notFound("Battle not found");

  const now = new Date();
  const isExpired = !!(battle.expiresAt && new Date(battle.expiresAt) < now) || !!battle.manuallyClosedAt;

  const matchupRows = await db
    .select({
      id: battleMatchups.id,
      movieAId: battleMatchups.movieAId,
      movieBId: battleMatchups.movieBId,
      order: battleMatchups.order,
      likes: battleMatchups.likes,
    })
    .from(battleMatchups)
    .where(eq(battleMatchups.battleId, id))
    .orderBy(battleMatchups.order);

  const movieIds = new Set<number>();
  for (const m of matchupRows) {
    movieIds.add(m.movieAId);
    movieIds.add(m.movieBId);
  }

  const movieRows = await db
    .select({ id: movies.id, title: movies.title, posterPath: movies.posterPath })
    .from(movies)
    .where(inArray(movies.id, [...movieIds]));

  const movieMap = new Map(movieRows.map((m) => [m.id, { title: m.title, posterPath: m.posterPath }]));

  const matchups = [];
  for (const m of matchupRows) {
    const [votes, userVoteResult] = await Promise.all([
      db
        .select({
          chosenMovieId: battleVotes.chosenMovieId,
          count: sql<number>`COUNT(*)`.as("count"),
        })
        .from(battleVotes)
        .where(eq(battleVotes.matchupId, m.id))
        .groupBy(battleVotes.chosenMovieId),
      isExpired ? Promise.resolve(null) : db
        .select({ chosenMovieId: battleVotes.chosenMovieId })
        .from(battleVotes)
        .where(and(eq(battleVotes.matchupId, m.id), eq(battleVotes.userId, userId)))
        .limit(1)
        .then((r) => r[0]),
    ]);

    const movieA = movieMap.get(m.movieAId) || { title: "Unknown", posterPath: null };
    const movieB = movieMap.get(m.movieBId) || { title: "Unknown", posterPath: null };
    const voteCountA = Number(votes.find((v) => v.chosenMovieId === m.movieAId)?.count || 0);
    const voteCountB = Number(votes.find((v) => v.chosenMovieId === m.movieBId)?.count || 0);

    matchups.push({
      id: m.id,
      movieA: { id: m.movieAId, ...movieA },
      movieB: { id: m.movieBId, ...movieB },
      order: m.order,
      voteCountA,
      voteCountB,
      userVote: userVoteResult?.chosenMovieId || null,
    });
  }

  const totalVotes = matchups.reduce((sum, m) => sum + m.voteCountA + m.voteCountB, 0);

  const data = {
    id: battle.id,
    title: battle.title,
    description: battle.description,
    creatorId: battle.userId,
    creatorUsername: battle.username,
    creatorDisplayName: battle.displayName,
    creatorAvatarUrl: battle.avatarUrl,
    matchupCount: matchups.length,
    totalVotes,
    isExpired,
    createdAt: battle.createdAt.toISOString(),
    expiresAt: battle.expiresAt?.toISOString() || null,
    matchups,
  };

  return successResponse(data);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { id } = await params;
  const body = await request.json();
  const { action } = body;

  const battle = await db
    .select()
    .from(battles)
    .where(eq(battles.id, id))
    .limit(1)
    .then((r) => r[0]);

  if (!battle) return notFound("Battle not found");
  if (battle.userId !== userId) return unauthorized();

  if (action === "close") {
    await db
      .update(battles)
      .set({ manuallyClosedAt: new Date() })
      .where(eq(battles.id, id));
    return successResponse({ closed: true });
  }

  return badRequest("Unknown action");
}
