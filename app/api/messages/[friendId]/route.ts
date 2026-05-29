import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import {
  conversations,
  conversationMessages,
  users,
  movies,
} from "@/lib/db/schema";
import {
  successResponse,
  unauthorized,
  notFound,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, or, and, desc, asc, inArray } from "drizzle-orm";

function sortedPair(a: string, b: string): [string, string] {
  return a < b ? [a, b] : [b, a];
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ friendId: string }> },
) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { friendId } = await params;

  const [p1, p2] = sortedPair(userId, friendId);

  const conv = await db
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

  if (!conv) return notFound("No conversation yet");

  // Get friend info
  const friend = await db
    .select({
      id: users.id,
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
    })
    .from(users)
    .where(eq(users.id, friendId))
    .limit(1)
    .then((r) => r[0] || null);

  // Get messages
  const messages = await db
    .select({
      id: conversationMessages.id,
      senderId: conversationMessages.senderId,
      type: conversationMessages.type,
      movieId: conversationMessages.movieId,
      content: conversationMessages.content,
      createdAt: conversationMessages.createdAt,
    })
    .from(conversationMessages)
    .where(eq(conversationMessages.conversationId, conv.id))
    .orderBy(asc(conversationMessages.createdAt));

  // Fetch movie info for movie-type messages
  const movieIds = messages
    .filter((m) => m.type === "movie" && m.movieId)
    .map((m) => m.movieId!);

  const movieMap = new Map<number, { id: number; title: string; posterPath: string | null }>();
  if (movieIds.length) {
    const movieRows = await db
      .select({
        id: movies.id,
        title: movies.title,
        posterPath: movies.posterPath,
      })
      .from(movies)
      .where(inArray(movies.id, movieIds));
    for (const m of movieRows) movieMap.set(m.id, m);
  }

  const enriched = messages.map((msg) => ({
    ...msg,
    isMine: msg.senderId === userId,
    movie: msg.movieId ? movieMap.get(msg.movieId) || null : null,
  }));

  return successResponse({ friend, messages: enriched });
}
