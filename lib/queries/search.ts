import { queryOptions, useQuery } from "@tanstack/react-query";
import { api } from "./client";

export const searchKeys = {
  all: ["search"] as const,
  query: (params: { q: string; type: string; page: number }) =>
    [...searchKeys.all, params] as const,
};

export function useSearch(query: string, type = "all", page = 1) {
  return useQuery({
    queryKey: searchKeys.query({ q: query, type, page }),
    queryFn: () =>
      api<{ data: unknown[] }>(
        `/api/search?query=${encodeURIComponent(query)}&type=${type}&page=${page}`,
      ),
    select: (res) => res.data,
    enabled: query.length > 0,
    staleTime: 60_000,
  });
}
