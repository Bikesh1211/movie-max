import { useInfiniteQuery } from "@tanstack/react-query";
import { api } from "./client";

export const clipKeys = {
  all: ["clips"] as const,
  list: () => [...clipKeys.all, "list"] as const,
};

export function useClipsFeed(limit = 20) {
  return useInfiniteQuery({
    queryKey: [...clipKeys.list(), { limit }] as const,
    queryFn: ({ pageParam }) =>
      api<{ data: unknown[] }>(
        `/api/clips?limit=${limit}&offset=${pageParam}`,
      ),
    initialPageParam: 0,
    getNextPageParam: (lastPage, _allPages, lastPageParam) => {
      if (!Array.isArray(lastPage.data)) return undefined;
      return (lastPageParam as number) + limit;
    },
    select: (data) => data.pages.flatMap((p) => p.data),
  });
}
