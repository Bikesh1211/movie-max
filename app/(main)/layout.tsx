import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { AppShellLayout } from "@/components/layout/AppShell";

export default async function MainLayout({ children }: { children: ReactNode }) {
  const { userId } = await auth();

  if (userId) {
    const [user] = await db
      .select({ onboardingCompletedAt: users.onboardingCompletedAt })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (user && !user.onboardingCompletedAt) {
      redirect("/onboarding");
    }
  }

  return <AppShellLayout>{children}</AppShellLayout>;
}
