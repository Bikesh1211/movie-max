import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { api } from "./client";

export const diaryKeys = {
  all: ["diary"] as const,
  entries: () => [...diaryKeys.all, "entries"] as const,
  library: () => [...diaryKeys.all, "library"] as const,
  watchlist: () => [...diaryKeys.all, "watchlist"] as const,
  favorites: () => [...diaryKeys.all, "favorites"] as const,
};

export function useDiary(limit = 20) {
  return useInfiniteQuery({
    queryKey: [...diaryKeys.entries(), { limit }] as const,
    queryFn: ({ pageParam }) =>
      api<{ data: unknown[] }>(
        `/api/diary?limit=${limit}&offset=${pageParam}`,
      ),
    initialPageParam: 0,
    getNextPageParam: (lastPage, _allPages, lastPageParam) => {
      if (!Array.isArray(lastPage.data)) return undefined;
      return (lastPageParam as number) + limit;
    },
    select: (data) => data.pages.flatMap((p) => p.data),
  });
}

export function useLibrary() {
  return useQuery({
    queryKey: diaryKeys.library(),
    queryFn: () => api<{ data: unknown[] }>("/api/user-movies"),
    select: (res) => res.data,
  });
}

export function useWatchlist() {
  return useQuery({
    queryKey: diaryKeys.watchlist(),
    queryFn: () => api<{ data: unknown[] }>("/api/watchlist"),
    select: (res) => res.data,
  });
}
