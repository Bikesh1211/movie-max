import { useQuery } from "@tanstack/react-query";
import { api } from "./client";

export const notifKeys = {
  all: ["notifications"] as const,
  list: () => [...notifKeys.all, "list"] as const,
};

export function useNotifications() {
  return useQuery({
    queryKey: notifKeys.list(),
    queryFn: () => api<{ data: unknown[] }>("/api/notifications"),
    select: (res) => res.data,
    refetchInterval: 60_000,
  });
}
