import { useQuery } from "@tanstack/react-query";
import { api } from "./client";

export const messageKeys = {
  all: ["messages"] as const,
  conversations: () => [...messageKeys.all, "conversations"] as const,
  messages: (friendId: string) => [...messageKeys.all, friendId] as const,
};

export function useConversations() {
  return useQuery({
    queryKey: messageKeys.conversations(),
    queryFn: () => api<{ data: unknown[] }>("/api/messages"),
    select: (res) => res.data,
  });
}

export function useMessages(friendId: string) {
  return useQuery({
    queryKey: messageKeys.messages(friendId),
    queryFn: () => api<{ data: unknown[] }>(`/api/messages/${friendId}`),
    select: (res) => res.data,
    refetchInterval: 30_000,
  });
}
