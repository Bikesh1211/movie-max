import {
  queryOptions,
  useQuery,
  useInfiniteQuery,
} from "@tanstack/react-query";
import { api } from "./client";

export const feedKeys = {
  all: ["feed"] as const,
  home: () => [...feedKeys.all, "home"] as const,
  activity: (limit: number) => [...feedKeys.home(), { limit }] as const,
  sections: () => [...feedKeys.all, "sections"] as const,
  reels: () => [...feedKeys.all, "reels"] as const,
};

interface FeedActivityItem {
  id: string;
  type: string;
  createdAt: string;
  metadata: Record<string, unknown>;
  user: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string | null;
  };
}

interface FeedHomeResponse {
  data: FeedActivityItem[];
  meta: { hasMore: boolean; offset: number };
}

export function useSections() {
  return useQuery({
    queryKey: feedKeys.sections(),
    queryFn: () => api<{ data: unknown }>("/api/feed/sections"),
    select: (res) => res.data,
    staleTime: 120_000,
  });
}

export function useHomeFeed(limit = 20) {
  return useInfiniteQuery({
    queryKey: feedKeys.activity(limit),
    queryFn: ({ pageParam }) =>
      api<FeedHomeResponse>(
        `/api/feed/home?limit=${limit}&offset=${pageParam}`,
      ),
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      lastPage.meta.hasMore ? lastPage.meta.offset : undefined,
    select: (data) => ({
      pages: data.pages.flatMap((p) => p.data),
      pageParams: data.pageParams,
    }),
    staleTime: 60_000,
  });
}

export function useReelsFeed() {
  return useInfiniteQuery({
    queryKey: feedKeys.reels(),
    queryFn: ({ pageParam }) =>
      api<{ data: unknown[]; hasMore: boolean }>(
        `/api/feed?limit=10&offset=${pageParam}`,
      ),
    initialPageParam: 0,
    getNextPageParam: (lastPage, _allPages, lastPageParam) => {
      if (!lastPage.hasMore) return undefined;
      return (lastPageParam as number) + 10;
    },
    select: (data) => ({
      pages: data.pages.flatMap((p) => p.data),
      pageParams: data.pageParams,
    }),
  });
}
