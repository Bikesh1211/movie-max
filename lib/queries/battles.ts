import { useQuery } from "@tanstack/react-query";
import { api } from "./client";

export const battleKeys = {
  all: ["battles"] as const,
  list: () => [...battleKeys.all, "list"] as const,
  detail: (id: string) => [...battleKeys.all, "detail", id] as const,
};

export function useBattles() {
  return useQuery({
    queryKey: battleKeys.list(),
    queryFn: () => api<{ data: unknown[] }>("/api/battles"),
    select: (res) => res.data,
  });
}

export function useBattleDetail(id: string) {
  return useQuery({
    queryKey: battleKeys.detail(id),
    queryFn: () => api<{ data: unknown }>(`/api/battles/${id}`),
    select: (res) => res.data,
  });
}
