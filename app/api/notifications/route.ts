import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { notifications, users } from "@/lib/db/schema";
import {
  successResponse,
  unauthorized,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const data = await db
    .select({
      id: notifications.id,
      type: notifications.type,
      title: notifications.title,
      message: notifications.message,
      link: notifications.link,
      isRead: notifications.isRead,
      createdAt: notifications.createdAt,
      sender: {
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        avatarUrl: users.avatarUrl,
      },
    })
    .from(notifications)
    .leftJoin(users, eq(notifications.senderId, users.id))
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(50);

  const unreadCount = data.filter((n) => !n.isRead).length;

  return successResponse(data, { unreadCount });
}

export async function PATCH() {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  await db
    .update(notifications)
    .set({ isRead: true })
    .where(eq(notifications.userId, userId));

  return successResponse({ read: true });
}
