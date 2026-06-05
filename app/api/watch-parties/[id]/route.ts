import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import {
  watchParties,
  watchPartyParticipants,
  users,
} from "@/lib/db/schema";
import {
  successResponse,
  unauthorized,
  notFound,
  badRequest,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, and } from "drizzle-orm";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { id } = await params;

  const party = await db
    .select()
    .from(watchParties)
    .where(eq(watchParties.id, id))
    .then((r) => r[0] ?? null);

  if (!party) return notFound("Watch party not found");
  console.log("[DEBUG-9b2f] GET party:", JSON.stringify(party));

  const participants = await db
    .select({
      id: watchPartyParticipants.id,
      userId: watchPartyParticipants.userId,
      status: watchPartyParticipants.status,
      joinedAt: watchPartyParticipants.joinedAt,
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
    })
    .from(watchPartyParticipants)
    .innerJoin(users, eq(watchPartyParticipants.userId, users.id))
    .where(eq(watchPartyParticipants.partyId, id))
    .orderBy(watchPartyParticipants.joinedAt);

  return successResponse({ party, participants });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { id } = await params;

  const party = await db
    .select()
    .from(watchParties)
    .where(eq(watchParties.id, id))
    .then((r) => r[0] ?? null);

  if (!party) return notFound("Watch party not found");
  if (party.hostUserId !== userId) return unauthorized();

  const body = await request.json();
  const { status } = body;

  if (!status || !["active", "paused", "ended"].includes(status)) {
    return badRequest("status must be 'active', 'paused', or 'ended'");
  }
  console.log("[DEBUG-9b2f] PATCH party:", id, "to status:", status);

  const [updated] = await db
    .update(watchParties)
    .set({ status })
    .where(eq(watchParties.id, id))
    .returning();

  return successResponse(updated);
}
