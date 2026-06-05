import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { clerkClient } from "@clerk/nextjs/server";

export async function getOrCreateUser(userId: string) {
  const existing = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (existing.length) return existing[0];

  let clerkUser: Record<string, unknown> | null = null;

  try {
    const client = await clerkClient();
    clerkUser = await client.users.getUser(userId) as unknown as Record<string, unknown>;
  } catch {
    // Clerk API unavailable — proceed with minimal data
  }

  const username = clerkUser?.username as string | undefined;
  const firstName = clerkUser?.firstName as string | undefined;
  const lastName = clerkUser?.lastName as string | undefined;
  const emailAddresses = clerkUser?.emailAddresses as Array<{ emailAddress: string }> | undefined;
  const imageUrl = clerkUser?.imageUrl as string | undefined;
  const unsafeMetadata = clerkUser?.unsafeMetadata as { bio?: string } | undefined;

  const [created] = await db
    .insert(users)
    .values({
      id: userId,
      clerkId: userId,
      username: username || `user_${userId.slice(-6)}`,
      displayName:
        firstName
          ? [firstName, lastName].filter(Boolean).join(" ") || "User"
          : "User",
      email: emailAddresses?.[0]?.emailAddress || "",
      avatarUrl: imageUrl || null,
      bio: unsafeMetadata?.bio || null,
    })
    .returning();

  return created;
}
