import { auth } from "@clerk/nextjs/server";
import { Webhook } from "svix";
import { headers } from "next/headers";
import { getOrCreateUser } from "@/lib/user";
import { time } from "@/lib/api/timing";

export async function getAuth() {
  return time("auth()", async () => {
    const session = await auth();
    return {
      userId: session.userId,
      isSignedIn: !!session.userId,
    };
  });
}

export async function requireAuth() {
  const { userId } = await getAuth();
  if (!userId) return null;
  await time("getOrCreateUser", () => getOrCreateUser(userId));
  return userId;
}

export async function verifyClerkWebhook() {
  const headerPayload = await headers();
  const svixId = headerPayload.get("svix-id");
  const svixTimestamp = headerPayload.get("svix-timestamp");
  const svixSignature = headerPayload.get("svix-signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    return null;
  }

  const secret = process.env.CLERK_WEBHOOK_SECRET;
  if (!secret) return null;

  const webhook = new Webhook(secret);
  return { webhook, svixId, svixTimestamp, svixSignature };
}
