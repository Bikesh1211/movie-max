"use client";

import { useEffect } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/queries/client";
import type { ReactNode } from "react";

export function OnboardingGate({ children }: { children: ReactNode }) {
  const { userId, isLoaded } = useAuth();
  const router = useRouter();

  const { data } = useQuery({
    queryKey: ["onboarding-status"],
    queryFn: () => api<{ completed: boolean }>("/api/user/onboarding-status"),
    enabled: isLoaded && !!userId,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (data && !data.completed) {
      router.replace("/onboarding");
    }
  }, [data, router]);

  return <>{children}</>;
}
