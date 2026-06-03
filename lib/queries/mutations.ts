"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "./client";
import { diaryKeys } from "./diary";
import { userKeys } from "./user";

interface XpPayload {
  awarded: boolean;
  xpEarned: number;
  newTotal: number;
  newLevel: number;
  oldLevel: number;
  leveledUp: boolean;
  levelTitle: string;
}

interface UserMoviePayload {
  movieId: number;
  status: "plan_to_watch" | "watching" | "watched";
  rating?: number | null;
  watchedAt?: string | null;
  review?: string | null;
  isPrivate?: boolean;
}

interface ReviewPayload {
  movieId: number;
  content: string;
  rating: number;
}

interface RecommendationPayload {
  movieId: number;
  recipientId: string;
}

export function useAddUserMovie() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UserMoviePayload) =>
      api<{ data: unknown; xp?: XpPayload }>("/api/user-movies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: diaryKeys.all });
      queryClient.invalidateQueries({ queryKey: userKeys.xp() });
    },
  });
}

export function useDeleteUserMovie() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (movieId: number) =>
      api(`/api/user-movies/${movieId}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: diaryKeys.all });
    },
  });
}

export function useSubmitReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ReviewPayload) =>
      api<{ data: unknown; xp?: XpPayload }>("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.xp() });
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
    },
  });
}

export function useSendRecommendation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RecommendationPayload) =>
      api("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientId: payload.recipientId,
          movieId: payload.movieId,
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["messages"] });
    },
  });
}

export function useToggleLike() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      targetType,
      targetId,
      liked,
    }: {
      targetType: string;
      targetId: string;
      liked: boolean;
    }) =>
      liked
        ? api(`/api/social/like?targetType=${targetType}&targetId=${targetId}`, {
            method: "DELETE",
          })
        : api("/api/social/like", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ targetType, targetId }),
          }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["social"] });
    },
  });
}
