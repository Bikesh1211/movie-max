import { useQuery } from "@tanstack/react-query";
import { api } from "./client";

export const recKeys = {
  all: ["recommendations"] as const,
  daily: () => [...recKeys.all, "daily"] as const,
  random: () => [...recKeys.all, "random"] as const,
};

export function useDailyPick() {
  return useQuery({
    queryKey: recKeys.daily(),
    queryFn: () => api<{ data: unknown }>("/api/recommendations/daily"),
    select: (res) => res.data,
    staleTime: 300_000,
  });
}

export function useRandomRecommendation() {
  return useQuery({
    queryKey: recKeys.random(),
    queryFn: () => api<{ data: unknown }>("/api/recommendations/random"),
    select: (res) => res.data,
    staleTime: 0,
  });
}
