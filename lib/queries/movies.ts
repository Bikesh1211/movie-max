import { queryOptions, useQuery } from "@tanstack/react-query";
import { api } from "./client";
import type { TMDBMovieListItem } from "@/lib/tmdb/types";

const BASE = "/api/movies";

export const movieKeys = {
  all: ["movies"] as const,
  lists: () => [...movieKeys.all, "list"] as const,
  list: (params: Record<string, string | undefined>) =>
    [...movieKeys.lists(), params] as const,
  details: () => [...movieKeys.all, "detail"] as const,
  detail: (id: number) => [...movieKeys.details(), id] as const,
  upcoming: () => [...movieKeys.all, "upcoming"] as const,
};

export interface MovieListParams {
  category?: string;
  genre?: string;
  page?: number;
  query?: string;
}

export function moviesListOptions(params: MovieListParams) {
  const qs = new URLSearchParams();
  if (params.category) qs.set("category", params.category);
  if (params.genre) qs.set("genre", params.genre);
  if (params.page) qs.set("page", String(params.page));
  if (params.query) qs.set("query", params.query);
  const search = qs.toString();

  return queryOptions({
    queryKey: movieKeys.list(params as Record<string, string | undefined>),
    queryFn: () =>
      api<{ data: TMDBMovieListItem[]; page: number; totalPages: number; total: number }>(
        `${BASE}${search ? `?${search}` : ""}`,
      ),
    select: (res) => res.data,
    staleTime: params.category === "trending" ? 180_000 : 300_000,
  });
}

export function useMoviesList(params: MovieListParams = {}) {
  return useQuery(moviesListOptions(params));
}

export function useMovieDetail(id: number) {
  return useQuery({
    queryKey: movieKeys.detail(id),
    queryFn: () => api<{ data: unknown }>(`${BASE}/${id}`),
    select: (res) => res.data,
    staleTime: Infinity,
  });
}

export function useUpcomingMovies() {
  return useQuery({
    queryKey: movieKeys.upcoming(),
    queryFn: () => api<{ data: unknown[] }>(`${BASE}/upcoming`),
    select: (res) => res.data,
  });
}

export interface SimilarMovieItem {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  vote_average: number;
}

export function useSimilarMovies(id: number) {
  return useQuery({
    queryKey: [...movieKeys.detail(id), "similar"],
    queryFn: () => api<{ data: SimilarMovieItem[] }>(`${BASE}/${id}/similar`),
    select: (res) => res.data,
    enabled: id > 0,
    staleTime: 300_000,
  });
}

export function useMovieRecommendations(id: number) {
  return useQuery({
    queryKey: [...movieKeys.detail(id), "recommendations"],
    queryFn: () => api<{ data: SimilarMovieItem[] }>(`${BASE}/${id}/recommendations`),
    select: (res) => res.data,
    enabled: id > 0,
    staleTime: 300_000,
  });
}
