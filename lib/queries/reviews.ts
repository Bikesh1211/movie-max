import { useInfiniteQuery } from "@tanstack/react-query";
import { api } from "./client";

export const reviewKeys = {
  all: ["reviews"] as const,
  list: () => [...reviewKeys.all, "list"] as const,
};

export function useReviewsFeed(limit = 30) {
  return useInfiniteQuery({
    queryKey: [...reviewKeys.list(), { limit }] as const,
    queryFn: ({ pageParam }) =>
      api<{ data: unknown[]; hasMore: boolean }>(
        `/api/reviews?limit=${limit}&offset=${pageParam}`,
      ),
    initialPageParam: 0,
    getNextPageParam: (lastPage, _allPages, lastPageParam) => {
      if (!lastPage.hasMore) return undefined;
      return (lastPageParam as number) + limit;
    },
    select: (data) => data.pages.flatMap((p) => p.data),
    staleTime: 30_000,
  });
}
