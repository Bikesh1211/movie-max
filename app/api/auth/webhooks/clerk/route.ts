import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { verifyClerkWebhook } from "@/lib/auth/clerk";
import { badRequest, successResponse } from "@/lib/api/response";
import { eq } from "drizzle-orm";

interface ClerkWebhookEvent {
  type: string;
  data: Record<string, unknown>;
}

export async function POST(request: Request) {
  const payload = await verifyClerkWebhook();
  if (!payload) {
    return badRequest("Invalid webhook signature");
  }

  const { webhook, svixId, svixTimestamp, svixSignature } = payload;
  const body = await request.text();

  let evt: ClerkWebhookEvent;
  try {
    evt = webhook.verify(body, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    }) as ClerkWebhookEvent;
  } catch {
    return badRequest("Webhook verification failed");
  }

  const { type, data } = evt;
  const d = data as {
    id: string;
    username?: string;
    first_name?: string;
    last_name?: string;
    image_url?: string;
    email_addresses?: Array<{ email_address: string }>;
    unsafe_metadata?: { bio?: string };
  };

  switch (type) {
    case "user.created": {
      await db.insert(users).values({
        id: d.id,
        clerkId: d.id,
        username: d.username || `user_${d.id.slice(-6)}`,
        displayName: d.first_name
          ? `${d.first_name} ${d.last_name || ""}`.trim()
          : "User",
        email: d.email_addresses?.[0]?.email_address || "",
        avatarUrl: d.image_url,
        bio: d.unsafe_metadata?.bio || null,
      });
      break;
    }
    case "user.updated": {
      await db
        .update(users)
        .set({
          username: d.username,
          displayName: d.first_name
            ? `${d.first_name} ${d.last_name || ""}`.trim()
            : "User",
          email: d.email_addresses?.[0]?.email_address || "",
          avatarUrl: d.image_url,
          bio: d.unsafe_metadata?.bio || null,
        })
        .where(eq(users.clerkId, d.id));
      break;
    }
    case "user.deleted": {
      await db.delete(users).where(eq(users.clerkId, d.id));
      break;
    }
  }

  return successResponse({ received: true });
}
