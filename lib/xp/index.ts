import { db } from "@/lib/db";
import { userStats, xpLogs } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";

export const XP_VALUES = {
  watch: 50,
  rating: 10,
  review: 25,
  comment: 5,
  like_received: 2,
} as const satisfies Record<string, number>;

export type XpActionType = keyof typeof XP_VALUES;

const LEVEL_TITLES: [number, number, string][] = [
  [1, 1, "New Viewer"],
  [2, 4, "Casual Watcher"],
  [5, 9, "Cinephile"],
  [10, 19, "Film Addict"],
  [20, 49, "Movie Critic"],
  [50, Infinity, "Legendary Director"],
];

export function calculateLevel(totalXp: number): number {
  return Math.floor(Math.sqrt(totalXp / 50)) || 1;
}

export function getLevelTitle(level: number): string {
  for (const [min, max, title] of LEVEL_TITLES) {
    if (level >= min && level <= max) return title;
  }
  return "Legendary Director";
}

export function getXpProgress(totalXp: number) {
  const level = calculateLevel(totalXp);
  const currentLevelXp = 50 * level * level;
  const nextLevelXp = 50 * (level + 1) * (level + 1);
  const progress = ((totalXp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100;
  return {
    level,
    title: getLevelTitle(level),
    totalXp,
    currentLevelXp,
    nextLevelXp,
    progress: Math.min(Math.max(progress, 0), 100),
  };
}

export async function ensureUserStats(userId: string) {
  await db
    .insert(userStats)
    .values({ userId })
    .onConflictDoNothing({ target: userStats.userId });
}

export async function addXP(
  userId: string,
  actionType: XpActionType,
  referenceType: string,
  referenceId: string,
): Promise<{
  awarded: boolean;
  xpEarned: number;
  newTotal: number;
  newLevel: number;
  oldLevel: number;
  leveledUp: boolean;
  levelTitle: string;
}> {
  const xpEarned = XP_VALUES[actionType];
  if (!xpEarned) return {
    awarded: false,
    xpEarned: 0,
    newTotal: 0,
    newLevel: 0,
    oldLevel: 0,
    leveledUp: false,
    levelTitle: "",
  };

  const existing = await db
    .select({ id: xpLogs.id })
    .from(xpLogs)
    .where(
      sql`${xpLogs.userId} = ${userId} AND ${xpLogs.actionType} = ${actionType} AND ${xpLogs.referenceId} = ${referenceId}`,
    )
    .limit(1);

  if (existing.length) {
    const stats = await db
      .select({ totalXp: userStats.totalXp })
      .from(userStats)
      .where(eq(userStats.userId, userId))
      .limit(1)
      .then((r) => r[0]);

    const totalXp = stats?.totalXp ?? 0;
    const level = calculateLevel(totalXp);
    return {
      awarded: false,
      xpEarned: 0,
      newTotal: totalXp,
      newLevel: level,
      oldLevel: level,
      leveledUp: false,
      levelTitle: getLevelTitle(level),
    };
  }

  await ensureUserStats(userId);

  const before = await db
    .select({ totalXp: userStats.totalXp })
    .from(userStats)
    .where(eq(userStats.userId, userId))
    .limit(1)
    .then((r) => r[0]);

  const oldTotal = before?.totalXp ?? 0;
  const oldLevel = calculateLevel(oldTotal);

  await db.insert(xpLogs).values({
    userId,
    actionType,
    xpEarned,
    referenceType,
    referenceId,
  });

  const newTotal = oldTotal + xpEarned;
  const newLevel = calculateLevel(newTotal);

  await db
    .update(userStats)
    .set({
      totalXp: newTotal,
      currentLevel: newLevel,
      moviesWatched: actionType === "watch" ? sql`${userStats.moviesWatched} + 1` : sql`${userStats.moviesWatched}`,
      reviewsCount: actionType === "review" ? sql`${userStats.reviewsCount} + 1` : sql`${userStats.reviewsCount}`,
      commentsCount: actionType === "comment" ? sql`${userStats.commentsCount} + 1` : sql`${userStats.commentsCount}`,
      likesReceived: actionType === "like_received" ? sql`${userStats.likesReceived} + 1` : sql`${userStats.likesReceived}`,
    })
    .where(eq(userStats.userId, userId));

  return {
    awarded: true,
    xpEarned,
    newTotal,
    newLevel,
    oldLevel,
    leveledUp: newLevel > oldLevel,
    levelTitle: getLevelTitle(newLevel),
  };
}
