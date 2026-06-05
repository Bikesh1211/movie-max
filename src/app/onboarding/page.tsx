import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { sql, desc } from "drizzle-orm";
import { OnboardingWizard } from "./OnboardingWizard";

export const dynamic = "force-dynamic";

async function getSuggestedUsers() {
  const suggested = await db
    .select({
      id: users.id,
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
      bio: users.bio,
    })
    .from(users)
    .orderBy(desc(
      sql`(SELECT COUNT(*)::int FROM follows WHERE follows.following_id = ${users.id})`,
    ))
    .limit(20);

  return suggested;
}

export default async function OnboardingPage() {
  const suggestedUsers = await getSuggestedUsers();

  return (
    <div className="onboarding-page">
      <div className="onboarding-container">
        <OnboardingWizard suggestedUsers={suggestedUsers} />
      </div>
    </div>
  );
}
