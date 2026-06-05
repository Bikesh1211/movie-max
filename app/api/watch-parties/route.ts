import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { watchParties, watchPartyParticipants, users } from "@/lib/db/schema";
import { successResponse, createdResponse, unauthorized, badRequest } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, and, desc, inArray } from "drizzle-orm";

export async function GET() {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const myParties = await db
    .select({
      id: watchParties.id,
      hostUserId: watchParties.hostUserId,
      movieTvId: watchParties.movieTvId,
      kind: watchParties.kind,
      season: watchParties.season,
      episode: watchParties.episode,
      status: watchParties.status,
      createdAt: watchParties.createdAt,
    })
    .from(watchPartyParticipants)
    .innerJoin(watchParties, eq(watchPartyParticipants.partyId, watchParties.id))
    .where(
      and(
        eq(watchPartyParticipants.userId, userId),
        eq(watchPartyParticipants.status, "joined"),
      ),
    )
    .orderBy(desc(watchParties.createdAt));

  return successResponse(myParties);
}

export async function POST(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const body = await request.json();
  const { movieTvId, kind, season, episode, inviteUserIds } = body;

  if (!movieTvId || !kind) {
    return badRequest("movieTvId and kind are required");
  }

  if (kind !== "movie" && kind !== "tv") {
    return badRequest("kind must be 'movie' or 'tv'");
  }

  const [party] = await db
    .insert(watchParties)
    .values({
      hostUserId: userId,
      movieTvId,
      kind,
      season: season ? Number(season) : null,
      episode: episode ? Number(episode) : null,
    })
    .returning();
  console.log("[DEBUG-9b2f] created party:", JSON.stringify(party));

  await db.insert(watchPartyParticipants).values({
    partyId: party.id,
    userId,
    status: "joined",
  });

  if (inviteUserIds && Array.isArray(inviteUserIds) && inviteUserIds.length > 0) {
    const validUsers = await db
      .select({ id: users.id })
      .from(users)
      .where(inArray(users.id, inviteUserIds));

    if (validUsers.length > 0) {
      await db.insert(watchPartyParticipants).values(
        validUsers.map((u) => ({
          partyId: party.id,
          userId: u.id,
          status: "invited" as const,
        })),
      );
    }
  }

  return createdResponse(party);
}
