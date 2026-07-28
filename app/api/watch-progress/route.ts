import { NextRequest } from "next/server";
import { and, desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { watchProgress } from "@/lib/db/schema";
import { requireAuth } from "@/lib/auth/clerk";
import { badRequest, successResponse, unauthorized } from "@/lib/api/response";
import { isCompleted, type WatchProgressEntry } from "@/lib/watch-progress/types";

const updateSchema = z.object({
  mediaType: z.enum(["movie", "tv"]),
  mediaId: z.number().int().positive(),
  title: z.string().min(1).max(300),
  posterPath: z.string().nullish(),
  backdropPath: z.string().nullish(),
  season: z.number().int().nonnegative().nullish(),
  episode: z.number().int().nonnegative().nullish(),
  episodeTitle: z.string().max(300).nullish(),
  stillPath: z.string().nullish(),
  positionSeconds: z.number().int().nonnegative().max(86_400),
  durationSeconds: z.number().int().positive().max(86_400).nullish(),
});

/** A single heartbeat, or a batch when migrating guest progress. */
const bodySchema = z.union([updateSchema, z.array(updateSchema).max(50)]);

const MAX_ROWS = 24;

/**
 * References the row Postgres tried to insert, so a batched upsert
 * updates each conflicting row with its own values instead of the
 * first one's.
 */
function incoming(column: string) {
  return sql.raw(`excluded."${column}"`);
}

function toEntry(row: typeof watchProgress.$inferSelect): WatchProgressEntry {
  return {
    mediaType: row.mediaType,
    mediaId: row.mediaId,
    title: row.title,
    posterPath: row.posterPath,
    backdropPath: row.backdropPath,
    season: row.season,
    episode: row.episode,
    episodeTitle: row.episodeTitle,
    stillPath: row.stillPath,
    positionSeconds: row.positionSeconds,
    durationSeconds: row.durationSeconds,
    completed: row.completed,
    updatedAt: row.updatedAt.toISOString(),
  };
}

/** GET /api/watch-progress — the caller's resumable titles, newest first. */
export async function GET() {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const rows = await db
    .select()
    .from(watchProgress)
    .where(
      and(eq(watchProgress.userId, userId), eq(watchProgress.completed, false)),
    )
    .orderBy(desc(watchProgress.updatedAt))
    .limit(MAX_ROWS);

  return successResponse(rows.map(toEntry));
}

/** PUT /api/watch-progress — upsert one entry, or a batch. */
export async function PUT(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return badRequest("Invalid watch progress payload");

  const updates = Array.isArray(parsed.data) ? parsed.data : [parsed.data];
  if (updates.length === 0) return successResponse([]);

  const rows = await db
    .insert(watchProgress)
    .values(
      updates.map((update) => ({
        userId,
        mediaType: update.mediaType,
        mediaId: update.mediaId,
        title: update.title,
        posterPath: update.posterPath ?? null,
        backdropPath: update.backdropPath ?? null,
        season: update.season ?? null,
        episode: update.episode ?? null,
        episodeTitle: update.episodeTitle ?? null,
        stillPath: update.stillPath ?? null,
        positionSeconds: update.positionSeconds,
        durationSeconds: update.durationSeconds ?? null,
        completed: isCompleted(update.positionSeconds, update.durationSeconds),
      })),
    )
    .onConflictDoUpdate({
      target: [watchProgress.userId, watchProgress.mediaType, watchProgress.mediaId],
      set: {
        title: incoming("title"),
        posterPath: incoming("poster_path"),
        backdropPath: incoming("backdrop_path"),
        season: incoming("season"),
        episode: incoming("episode"),
        episodeTitle: incoming("episode_title"),
        stillPath: incoming("still_path"),
        positionSeconds: incoming("position_seconds"),
        durationSeconds: incoming("duration_seconds"),
        completed: incoming("completed"),
        updatedAt: new Date(),
      },
    })
    .returning();

  return successResponse(rows.map(toEntry));
}

/** DELETE /api/watch-progress?mediaType=tv&mediaId=1399 — remove from the rail. */
export async function DELETE(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { searchParams } = new URL(request.url);
  const mediaType = searchParams.get("mediaType");
  const mediaId = Number(searchParams.get("mediaId"));

  if (mediaType !== "movie" && mediaType !== "tv") {
    return badRequest("mediaType must be 'movie' or 'tv'");
  }
  if (!Number.isInteger(mediaId) || mediaId <= 0) {
    return badRequest("mediaId must be a positive integer");
  }

  await db
    .delete(watchProgress)
    .where(
      and(
        eq(watchProgress.userId, userId),
        eq(watchProgress.mediaType, mediaType),
        eq(watchProgress.mediaId, mediaId),
      ),
    );

  return successResponse({ removed: true });
}
