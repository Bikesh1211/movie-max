import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { notifications } from "@/lib/db/schema";
import { successResponse, unauthorized } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq } from "drizzle-orm";

export async function PATCH(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { id } = await params;

  await db
    .update(notifications)
    .set({ isRead: true })
    .where(eq(notifications.id, id));

  return successResponse({ read: true });
}
