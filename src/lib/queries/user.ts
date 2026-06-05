import { queryOptions, useQuery } from "@tanstack/react-query";
import { api } from "./client";

export const userKeys = {
  all: ["user"] as const,
  xp: () => [...userKeys.all, "xp"] as const,
  me: () => [...userKeys.all, "me"] as const,
  profile: (username: string) => [...userKeys.all, "profile", username] as const,
};

export interface UserXPData {
  totalXp: number;
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progress: number;
  moviesWatched: number;
  reviewsCount: number;
  commentsCount: number;
  likesReceived: number;
}

export function useUserXP() {
  return useQuery({
    queryKey: userKeys.xp(),
    queryFn: () => api<{ data: UserXPData }>("/api/user/xp"),
    select: (res) => res.data,
    staleTime: 120_000,
  });
}

export function useCurrentUser() {
  return useQuery({
    queryKey: userKeys.me(),
    queryFn: () => api<{ data: unknown }>("/api/users/me"),
    select: (res) => res.data,
    staleTime: 300_000,
  });
}

export function useUserProfile(username: string) {
  return useQuery({
    queryKey: userKeys.profile(username),
    queryFn: () => api<{ data: unknown }>(`/api/users/${username}`),
    select: (res) => res.data,
    staleTime: 60_000,
  });
}
