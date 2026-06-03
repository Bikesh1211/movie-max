import { useQuery } from "@tanstack/react-query";
import { api } from "./client";

export const reelKeys = {
  all: ["reels"] as const,
  list: () => [...reelKeys.all, "list"] as const,
};

export function useReels() {
  return useQuery({
    queryKey: reelKeys.list(),
    queryFn: () => api<{ data: unknown[] }>("/api/reels"),
    select: (res) => res.data,
  });
}
