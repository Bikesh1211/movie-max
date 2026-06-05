import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { watchParties, watchPartyParticipants } from "@/lib/db/schema";
import {
  successResponse,
  createdResponse,
  unauthorized,
  notFound,
  conflict,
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

  const participants = await db
    .select()
    .from(watchPartyParticipants)
    .where(eq(watchPartyParticipants.partyId, id));

  return successResponse(participants);
}

export async function POST(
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

  const body = await request.json();
  const action = body.action ?? "join";

  if (action === "join") {
    const existing = await db
      .select()
      .from(watchPartyParticipants)
      .where(
        and(
          eq(watchPartyParticipants.partyId, id),
          eq(watchPartyParticipants.userId, userId),
        ),
      )
      .then((r) => r[0] ?? null);

    if (existing) {
      if (existing.status === "joined") {
        return conflict("Already joined this party");
      }
      const [updated] = await db
        .update(watchPartyParticipants)
        .set({ status: "joined", joinedAt: new Date() })
        .where(eq(watchPartyParticipants.id, existing.id))
        .returning();
      return successResponse(updated);
    }

    const [participant] = await db
      .insert(watchPartyParticipants)
      .values({ partyId: id, userId, status: "joined" })
      .returning();

    return createdResponse(participant);
  }

  if (action === "leave") {
    const existing = await db
      .select()
      .from(watchPartyParticipants)
      .where(
        and(
          eq(watchPartyParticipants.partyId, id),
          eq(watchPartyParticipants.userId, userId),
        ),
      )
      .then((r) => r[0] ?? null);

    if (!existing) return notFound("Not a participant");

    const [updated] = await db
      .update(watchPartyParticipants)
      .set({ status: "left" })
      .where(eq(watchPartyParticipants.id, existing.id))
      .returning();

    return successResponse(updated);
  }

  return badRequest("action must be 'join' or 'leave'");
}
