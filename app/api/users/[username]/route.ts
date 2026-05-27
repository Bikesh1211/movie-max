import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { successResponse, errorResponse, notFound } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq } from "drizzle-orm";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ username: string }> },
) {
  const { username } = await params;

  const user = await db
    .select()
    .from(users)
    .where(eq(users.username, username))
    .limit(1);

  if (!user.length) return notFound("User not found");

  const { clerkId, ...profile } = user[0];
  return successResponse(profile);
}
