import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import {
  conversations,
  conversationMessages,
  users,
  movies,
  follows,
  notifications,
} from "@/lib/db/schema";
import {
  successResponse,
  createdResponse,
  unauthorized,
  badRequest,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, or, and, desc, sql, inArray, not } from "drizzle-orm";
import { logActivity } from "@/lib/activity";

function sortedPair(a: string, b: string): [string, string] {
  return a < b ? [a, b] : [b, a];
}

// GET /api/messages — list conversations + followed users for current user
export async function GET() {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const list = await db
    .select({
      id: conversations.id,
      participant1Id: conversations.participant1Id,
      participant2Id: conversations.participant2Id,
      lastMessageAt: conversations.lastMessageAt,
      lastMessagePreview: conversations.lastMessagePreview,
      otherUserId: sql<string>`
        CASE WHEN ${conversations.participant1Id} = ${userId}
          THEN ${conversations.participant2Id}
          ELSE ${conversations.participant1Id}
        END
      `,
    })
    .from(conversations)
    .where(
      or(
        eq(conversations.participant1Id, userId),
        eq(conversations.participant2Id, userId),
      ),
    )
    .orderBy(desc(conversations.lastMessageAt));

  // Fetch other user info for each conversation
  const otherIds = list.map((c) => c.otherUserId);
  const otherUsers = otherIds.length
    ? await db
        .select({
          id: users.id,
          username: users.username,
          displayName: users.displayName,
          avatarUrl: users.avatarUrl,
        })
        .from(users)
        .where(inArray(users.id, otherIds))
    : [];

  const userMap = new Map(otherUsers.map((u) => [u.id, u]));

  const enriched = list.map((c) => ({
    id: c.id,
    lastMessageAt: c.lastMessageAt,
    lastMessagePreview: c.lastMessagePreview,
    otherUser: userMap.get(c.otherUserId) || null,
    hasConversation: true,
  }));

  // Also fetch followed users who don't have conversations yet
  const conditions = [eq(follows.followerId, userId)];
  if (otherIds.length) conditions.push(not(inArray(users.id, otherIds)));

  const followedUsers = await db
    .select({
      id: users.id,
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
    })
    .from(follows)
    .innerJoin(users, eq(follows.followingId, users.id))
    .where(and(...conditions))
    .orderBy(users.displayName);

  const followedEnriched = followedUsers.map((u) => ({
    id: u.id,
    lastMessageAt: null,
    lastMessagePreview: null,
    otherUser: u,
    hasConversation: false,
  }));

  return successResponse([...enriched, ...followedEnriched]);
}

// POST /api/messages — send a movie recommendation (text-only disabled)
export async function POST(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const body = await request.json();
  const { recipientId, movieId, content } = body as {
    recipientId?: string;
    movieId?: number;
    content?: string;
  };

  if (!recipientId) return badRequest("recipientId is required");
  if (recipientId === userId) return badRequest("Cannot send message to yourself");
  if (!movieId) return badRequest("movieId is required — only movie recommendations are supported");

  const [p1, p2] = sortedPair(userId, recipientId);

  // Find or create conversation
  let conv = await db
    .select()
    .from(conversations)
    .where(
      and(
        eq(conversations.participant1Id, p1),
        eq(conversations.participant2Id, p2),
      ),
    )
    .limit(1)
    .then((r) => r[0] || null);

  if (!conv) {
    [conv] = await db
      .insert(conversations)
      .values({
        participant1Id: p1,
        participant2Id: p2,
      })
      .returning();
  }

  const preview = "Shared a movie recommendation";

  const msg = await db
    .insert(conversationMessages)
    .values({
      conversationId: conv.id,
      senderId: userId,
      type: "movie",
      movieId,
      content: content || null,
    })
    .returning()
    .then((r) => r[0]);

  // Update conversation metadata
  await db
    .update(conversations)
    .set({ lastMessageAt: msg.createdAt, lastMessagePreview: preview })
    .where(eq(conversations.id, conv.id));

  // Determine movie title for notification
  const movie = await db
    .select({ title: movies.title })
    .from(movies)
    .where(eq(movies.id, movieId))
    .limit(1)
    .then((r) => r[0]);
  const movieTitle = movie?.title || "";

  // Create notification for recipient
  const sender = await db
    .select({ displayName: users.displayName })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1)
    .then((r) => r[0]);

  await db.insert(notifications).values({
    userId: recipientId,
    senderId: userId,
    type: "message",
    title: `New message from ${sender?.displayName || "someone"}`,
    message: `recommended ${movieTitle}`,
    link: `/messages/${userId}`,
  });

  logActivity(userId, "message", {
    recipientId,
    movieId,
    movieTitle,
  });

  return createdResponse(msg);
}
