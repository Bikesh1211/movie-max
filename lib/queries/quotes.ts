import { useQuery } from "@tanstack/react-query";
import { api } from "./client";

export const quoteKeys = {
  all: ["quotes"] as const,
  list: () => [...quoteKeys.all, "list"] as const,
  random: () => [...quoteKeys.all, "random"] as const,
};

export function useQuotes() {
  return useQuery({
    queryKey: quoteKeys.list(),
    queryFn: () => api<{ data: unknown[] }>("/api/quotes"),
    select: (res) => res.data,
  });
}
