import { useQuery } from "@tanstack/react-query";
import { api } from "./client";

export const friendKeys = {
  all: ["friends"] as const,
  list: () => [...friendKeys.all, "list"] as const,
  followers: () => [...friendKeys.all, "followers"] as const,
  suggestions: () => [...friendKeys.all, "suggestions"] as const,
};

export function useFriends() {
  return useQuery({
    queryKey: friendKeys.list(),
    queryFn: () => api<{ data: unknown[] }>("/api/social/following"),
    select: (res) => res.data,
  });
}

export function useFollowers() {
  return useQuery({
    queryKey: friendKeys.followers(),
    queryFn: () => api<{ data: unknown[] }>("/api/social/followers"),
    select: (res) => res.data,
  });
}

export function useSuggestions() {
  return useQuery({
    queryKey: friendKeys.suggestions(),
    queryFn: () => api<{ data: unknown[] }>("/api/social/suggestions"),
    select: (res) => res.data,
  });
}
