import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { battles, battleMatchups, battleVotes, users, follows, movies } from "@/lib/db/schema";
import {
  successResponse,
  createdResponse,
  badRequest,
  unauthorized,
  errorResponse,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, desc, sql, and, inArray } from "drizzle-orm";
import { logActivity } from "@/lib/activity";
import { createId } from "@paralleldrive/cuid2";

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

interface TMDBDetail {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  genres: { id: number; name: string }[];
}

async function fetchMovieFromTMDB(movieId: number): Promise<TMDBDetail | null> {
  try {
    const url = `${TMDB_BASE}/movie/${movieId}?api_key=${API_KEY}&language=en-US`;
    const res = await fetch(url);
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

async function ensureMovieCached(movieId: number): Promise<void> {
  const existing = await db
    .select({ id: movies.id })
    .from(movies)
    .where(eq(movies.id, movieId))
    .limit(1);

  if (existing.length) return;

  const detail = await fetchMovieFromTMDB(movieId);
  if (!detail) return;

  await db
    .insert(movies)
    .values({
      id: detail.id,
      title: detail.title,
      overview: detail.overview,
      posterPath: detail.poster_path,
      backdropPath: detail.backdrop_path,
      releaseDate: detail.release_date,
      voteAverage: detail.vote_average,
      genres: detail.genres,
    })
    .onConflictDoNothing({ target: movies.id });
}

export async function GET(request: NextRequest) {
  try {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { searchParams } = new URL(request.url);
  const tab = searchParams.get("tab") || "trending";
  const limit = Math.min(Number(searchParams.get("limit")) || 20, 50);
  const offset = Math.max(Number(searchParams.get("offset")) || 0, 0);
  const movieId = searchParams.get("movieId") ? Number(searchParams.get("movieId")) : null;

  const now = new Date();

  if (movieId) {
    const matchingBattleIds = await db
      .select({ battleId: battleMatchups.battleId })
      .from(battleMatchups)
      .where(
        sql`(${battleMatchups.movieAId} = ${movieId} OR ${battleMatchups.movieBId} = ${movieId})`,
      )
      .groupBy(battleMatchups.battleId)
      .then((r) => r.map((x) => x.battleId));

    if (matchingBattleIds.length === 0) return successResponse([]);

    const rows = await db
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
      .where(
        sql`${inArray(battles.id, matchingBattleIds)} AND (${battles.expiresAt} IS NULL OR ${battles.expiresAt} >= ${now}) AND ${battles.manuallyClosedAt} IS NULL`,
      )
      .orderBy(desc(battles.createdAt))
      .limit(limit)
      .offset(offset);

    const data = await enrichBattles(rows, now);
    return successResponse(data);
  }

  const baseConditions: ReturnType<typeof sql>[] = [];

  if (tab === "expired") {
    baseConditions.push(
      sql`(${battles.expiresAt} IS NOT NULL AND ${battles.expiresAt} < ${now}) OR ${battles.manuallyClosedAt} IS NOT NULL`,
    );
  } else if (tab === "following") {
    const followedIds = await db
      .select({ followingId: follows.followingId })
      .from(follows)
      .where(eq(follows.followerId, userId))
      .then((r) => r.map((f) => f.followingId));

    if (followedIds.length === 0) return successResponse([]);
    baseConditions.push(inArray(battles.userId, followedIds));
  } else if (tab === "trending") {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const trendingIds = await db
      .select({ battleId: battleMatchups.battleId })
      .from(battleVotes)
      .innerJoin(battleMatchups, eq(battleVotes.matchupId, battleMatchups.id))
      .where(sql`${battleVotes.createdAt} >= ${oneDayAgo}`)
      .groupBy(battleMatchups.battleId)
      .orderBy(sql`COUNT(*) DESC`)
      .limit(limit)
      .then((r) => [...new Set(r.map((x) => x.battleId))]);

    if (trendingIds.length > 0) {
      baseConditions.push(inArray(battles.id, trendingIds));
    } else {
      baseConditions.push(
        sql`(${battles.expiresAt} IS NULL OR ${battles.expiresAt} >= ${now}) AND ${battles.manuallyClosedAt} IS NULL`,
      );
    }
  }

  const rows = await db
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
    .where(
      baseConditions.length > 0 ? and(...baseConditions) : sql`1=1`,
    )
    .orderBy(desc(battles.createdAt))
    .limit(limit)
    .offset(offset);

  const data = await enrichBattles(rows, now);
  return successResponse(data);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    const detail = (e as Record<string, unknown>)?.detail || "";
    console.error("[battles-get] error:", msg, detail);
    return errorResponse(detail ? `${msg} — ${detail}` : msg);
  }
}

async function enrichBattles(
  rows: Array<{
    id: string;
    title: string;
    description: string | null;
    userId: string;
    username: string;
    displayName: string;
    avatarUrl: string | null;
    createdAt: Date;
    expiresAt: Date | null;
    manuallyClosedAt: Date | null;
  }>,
  now: Date,
) {
  const battleIds = rows.map((r) => r.id);
  let matchupCounts: Record<string, number> = {};
  let voteCounts: Record<string, number> = {};

  if (battleIds.length > 0) {
    const matchups = await db
      .select({
        battleId: battleMatchups.battleId,
        count: sql<number>`COUNT(*)`.as("count"),
      })
      .from(battleMatchups)
      .where(inArray(battleMatchups.battleId, battleIds))
      .groupBy(battleMatchups.battleId);

    matchupCounts = Object.fromEntries(
      matchups.map((m) => [m.battleId, m.count]),
    );

    const votesByBattle = await db
      .select({
        battleId: battleMatchups.battleId,
        count: sql<number>`COUNT(*)`.as("count"),
      })
      .from(battleVotes)
      .innerJoin(battleMatchups, eq(battleVotes.matchupId, battleMatchups.id))
      .where(inArray(battleMatchups.battleId, battleIds))
      .groupBy(battleMatchups.battleId);

    voteCounts = Object.fromEntries(
      votesByBattle.map((v) => [v.battleId, v.count]),
    );
  }

  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description,
    creatorId: r.userId,
    creatorUsername: r.username,
    creatorDisplayName: r.displayName,
    creatorAvatarUrl: r.avatarUrl,
    matchupCount: matchupCounts[r.id] || 0,
    totalVotes: voteCounts[r.id] || 0,
    isExpired: !!(r.expiresAt && new Date(r.expiresAt) < now) || !!r.manuallyClosedAt,
    createdAt: r.createdAt.toISOString(),
    expiresAt: r.expiresAt?.toISOString() || null,
  }));
}

export async function POST(request: NextRequest) {
  try {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const body = await request.json();
  const { title, description, matchups: rawMatchups, expiresInDays } = body;

  if (!title || !rawMatchups || !Array.isArray(rawMatchups) || rawMatchups.length === 0) {
    return badRequest("title and matchups (non-empty array) are required");
  }
  if (title.length > 200) return badRequest("Title too long (max 200 chars)");
  if (rawMatchups.length > 10) return badRequest("Maximum 10 matchups per battle");

  for (const [i, m] of rawMatchups.entries()) {
    if (!m.movieAId || !m.movieBId) {
      return badRequest(`Matchup ${i + 1}: both movies are required`);
    }
    if (m.movieAId === m.movieBId) {
      return badRequest(`Matchup ${i + 1}: cannot pit a movie against itself`);
    }
  }

  const allMovieIds = [...new Set(rawMatchups.flatMap((m: { movieAId: number; movieBId: number }) => [m.movieAId, m.movieBId]))];
  await Promise.all(allMovieIds.map(ensureMovieCached));

  const expiresAt = expiresInDays
    ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000)
    : null;

  const battleId = createId();

  await db.insert(battles).values({
    id: battleId,
    userId,
    title,
    description: description || null,
    expiresAt,
  });

  const matchupRows = rawMatchups.map((m: { movieAId: number; movieBId: number }, i: number) => ({
    id: createId(),
    battleId,
    movieAId: m.movieAId,
    movieBId: m.movieBId,
    order: i,
  }));

  await db.insert(battleMatchups).values(matchupRows);

  logActivity(userId, "battle", {
    battleId,
    battleTitle: title,
    matchupCount: matchupRows.length,
  });

  return createdResponse({ id: battleId });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    const detail = (e as Record<string, unknown>)?.detail || "";
    console.error("[battles-post] error:", msg, detail);
    return errorResponse(detail ? `${msg} — ${detail}` : msg);
  }
}
