import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import {
  watchPartyParticipants,
  partyMessages,
  users,
} from "@/lib/db/schema";
import {
  successResponse,
  createdResponse,
  unauthorized,
  notFound,
  badRequest,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, and, desc } from "drizzle-orm";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { id } = await params;

  const membership = await db
    .select()
    .from(watchPartyParticipants)
    .where(
      and(
        eq(watchPartyParticipants.partyId, id),
        eq(watchPartyParticipants.userId, userId),
        eq(watchPartyParticipants.status, "joined"),
      ),
    )
    .then((r) => r[0] ?? null);

  if (!membership) return notFound("Not a participant");

  const messages = await db
    .select({
      id: partyMessages.id,
      userId: partyMessages.userId,
      content: partyMessages.content,
      createdAt: partyMessages.createdAt,
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
    })
    .from(partyMessages)
    .innerJoin(users, eq(partyMessages.userId, users.id))
    .where(eq(partyMessages.partyId, id))
    .orderBy(desc(partyMessages.createdAt))
    .limit(100);

  return successResponse(messages.reverse());
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { id } = await params;

  const membership = await db
    .select()
    .from(watchPartyParticipants)
    .where(
      and(
        eq(watchPartyParticipants.partyId, id),
        eq(watchPartyParticipants.userId, userId),
        eq(watchPartyParticipants.status, "joined"),
      ),
    )
    .then((r) => r[0] ?? null);

  if (!membership) return notFound("Not a participant");

  const body = await request.json();
  const { content } = body;

  if (!content || typeof content !== "string" || !content.trim()) {
    return badRequest("content is required");
  }

  const [message] = await db
    .insert(partyMessages)
    .values({ partyId: id, userId, content: content.trim() })
    .returning();

  const user = await db
    .select({
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
    })
    .from(users)
    .where(eq(users.id, userId))
    .then((r) => r[0] ?? null);

  return createdResponse({
    ...message,
    username: user?.username ?? "",
    displayName: user?.displayName ?? "",
    avatarUrl: user?.avatarUrl ?? null,
  });
}
