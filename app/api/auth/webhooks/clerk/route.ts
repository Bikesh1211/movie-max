import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { verifyClerkWebhook } from "@/lib/auth/clerk";
import { badRequest, successResponse } from "@/lib/api/response";
import { eq } from "drizzle-orm";

export async function POST(request: Request) {
  const payload = await verifyClerkWebhook();
  if (!payload) {
    return badRequest("Invalid webhook signature");
  }

  const { webhook, svixId, svixTimestamp, svixSignature } = payload;
  const body = await request.text();

  let evt: any;
  try {
    evt = webhook.verify(body, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    });
  } catch {
    return badRequest("Webhook verification failed");
  }

  const { type, data } = evt;

  switch (type) {
    case "user.created": {
      await db.insert(users).values({
        id: data.id,
        clerkId: data.id,
        username: data.username || `user_${data.id.slice(-6)}`,
        displayName: data.first_name
          ? `${data.first_name} ${data.last_name || ""}`.trim()
          : "User",
        email: data.email_addresses?.[0]?.email_address || "",
        avatarUrl: data.image_url,
        bio: data.unsafe_metadata?.bio || null,
      });
      break;
    }
    case "user.updated": {
      await db
        .update(users)
        .set({
          username: data.username,
          displayName: data.first_name
            ? `${data.first_name} ${data.last_name || ""}`.trim()
            : "User",
          email: data.email_addresses?.[0]?.email_address || "",
          avatarUrl: data.image_url,
          bio: data.unsafe_metadata?.bio || null,
        })
        .where(eq(users.clerkId, data.id));
      break;
    }
    case "user.deleted": {
      await db.delete(users).where(eq(users.clerkId, data.id));
      break;
    }
  }

  return successResponse({ received: true });
}
