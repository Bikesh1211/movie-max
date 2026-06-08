import { useQuery } from "@tanstack/react-query";
import { api } from "./client";

export const personKeys = {
  all: ["person"] as const,
  detail: (id: number) => [...personKeys.all, id] as const,
};

export function usePersonDetail<T = unknown>(id: number) {
  return useQuery({
    queryKey: personKeys.detail(id),
    queryFn: () => api<{ data: T }>(`/api/person/${id}`),
    select: (res) => res.data,
    staleTime: Infinity,
  });
}
