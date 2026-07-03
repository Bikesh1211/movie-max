import { queryOptions, useQuery } from "@tanstack/react-query";
import { api } from "./client";
import type {
  TMDBTVListItem,
  TMDBTVSeasonDetail,
} from "@/lib/tmdb/types";

const BASE = "/api/tv";

export const tvKeys = {
  all: ["tv"] as const,
  lists: () => [...tvKeys.all, "list"] as const,
  list: (params: Record<string, string | undefined>) =>
    [...tvKeys.lists(), params] as const,
  details: () => [...tvKeys.all, "detail"] as const,
  detail: (id: number) => [...tvKeys.details(), id] as const,
  seasons: () => [...tvKeys.all, "season"] as const,
  season: (tvId: number, seasonNumber: number) =>
    [...tvKeys.seasons(), tvId, seasonNumber] as const,
};

export interface TVListParams {
  category?: string;
  genre?: string;
  page?: number;
  query?: string;
}

export function tvListOptions(params: TVListParams) {
  const qs = new URLSearchParams();
  if (params.category) qs.set("category", params.category);
  if (params.genre) qs.set("genre", params.genre);
  if (params.page) qs.set("page", String(params.page));
  if (params.query) qs.set("query", params.query);
  const search = qs.toString();

  return queryOptions({
    queryKey: tvKeys.list(params as Record<string, string | undefined>),
    queryFn: () =>
      api<{ data: TMDBTVListItem[] }>(`${BASE}${search ? `?${search}` : ""}`),
    select: (res) => res.data,
    staleTime: params.category === "trending" ? 180_000 : 300_000,
  });
}

export function useTVList(params: TVListParams = {}) {
  return useQuery(tvListOptions(params));
}

export function useTVDetail(id: number) {
  return useQuery({
    queryKey: tvKeys.detail(id),
    queryFn: () => api<{ data: unknown }>(`${BASE}/${id}`),
    select: (res) => res.data,
    staleTime: Infinity,
  });
}

export interface SimilarTVItem {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  vote_average: number;
}

export function useSimilarTVShows(id: number) {
  return useQuery({
    queryKey: [...tvKeys.detail(id), "similar"],
    queryFn: () => api<{ data: SimilarTVItem[] }>(`${BASE}/${id}/similar`),
    select: (res) => res.data,
    enabled: id > 0,
    staleTime: 300_000,
  });
}

export function useTVRecommendations(id: number) {
  return useQuery({
    queryKey: [...tvKeys.detail(id), "recommendations"],
    queryFn: () => api<{ data: SimilarTVItem[] }>(`${BASE}/${id}/recommendations`),
    select: (res) => res.data,
    enabled: id > 0,
    staleTime: 300_000,
  });
}

export function useTVSeasonEpisodes(tvId: number, seasonNumber: number) {
  return useQuery({
    queryKey: tvKeys.season(tvId, seasonNumber),
    queryFn: () =>
      api<{ data: TMDBTVSeasonDetail }>(
        `${BASE}/${tvId}/season/${seasonNumber}`,
      ),
    select: (res) => res.data,
    staleTime: 300_000,
    enabled: seasonNumber > 0,
  });
}
