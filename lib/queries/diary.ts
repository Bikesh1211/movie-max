import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { api } from "./client";

export const diaryKeys = {
  all: ["diary"] as const,
  entries: () => [...diaryKeys.all, "entries"] as const,
  entriesByStatus: (status: string) => [...diaryKeys.entries(), status] as const,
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

export function useUserMovies(status: string) {
  return useQuery({
    queryKey: diaryKeys.entriesByStatus(status),
    queryFn: () =>
      api<{ data: unknown[] }>(
        `/api/user-movies?status=${encodeURIComponent(status)}`,
      ),
    select: (res) => res.data,
    staleTime: 30_000,
  });
}

export function useUserMovieEntry(movieId: number) {
  return useQuery({
    queryKey: [...diaryKeys.all, "entry", movieId] as const,
    queryFn: () => api<{ data: unknown }>(`/api/user-movies/${movieId}`),
    select: (res) => res.data,
    staleTime: 60_000,
  });
}

export function useWatchlist() {
  return useQuery({
    queryKey: diaryKeys.watchlist(),
    queryFn: () => api<{ data: unknown[] }>("/api/watchlist"),
    select: (res) => res.data,
  });
}
