"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/queries/client";
import { getPartyChannel, type SyncEvent } from "@/lib/realtime/client";
import type { RealtimeChannel } from "@supabase/supabase-js";

interface Participant {
  id: string;
  userId: string;
  status: "invited" | "joined" | "left";
  joinedAt: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
}

interface PartyRecord {
  id: string;
  hostUserId: string;
  movieTvId: number;
  kind: "movie" | "tv";
  season: number | null;
  episode: number | null;
  status: "active" | "paused" | "ended";
  createdAt: string;
}

interface PartyDetailResponse {
  data: {
    party: PartyRecord;
    participants: Participant[];
  };
}

interface Message {
  id: string;
  userId: string;
  content: string;
  createdAt: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
}

interface MessagesResponse {
  data: Message[];
}

interface UseWatchPartyOptions {
  partyId: string;
}

export function useWatchParty({ partyId }: UseWatchPartyOptions) {
  const queryClient = useQueryClient();
  const [syncEvents, setSyncEvents] = useState<SyncEvent[]>([]);
  const [presence, setPresence] = useState<Record<string, { username: string }>>({});
  const channelRef = useRef<RealtimeChannel | null>(null);
  const [connected, setConnected] = useState(false);
  const isPartyIdValid = !!partyId && partyId !== "undefined";

  const { data: partyData, isLoading: partyLoading } = useQuery({
    queryKey: ["watch-party", partyId],
    queryFn: () =>
      api<PartyDetailResponse>(`/api/watch-parties/${partyId}`).then((r) => r.data),
    enabled: isPartyIdValid,
  });

  const { data: messages, isLoading: messagesLoading } = useQuery({
    queryKey: ["watch-party-messages", partyId],
    queryFn: () =>
      api<MessagesResponse>(`/api/watch-parties/${partyId}/messages`).then((r) => r.data),
    enabled: isPartyIdValid,
    refetchInterval: 10_000,
  });

  const joinMutation = useMutation({
    mutationFn: () =>
      api(`/api/watch-parties/${partyId}/participants`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "join" }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["watch-party", partyId] });
    },
  });

  const leaveMutation = useMutation({
    mutationFn: () =>
      api(`/api/watch-parties/${partyId}/participants`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "leave" }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["watch-party", partyId] });
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: (content: string) =>
      api<{ data: Message }>(`/api/watch-parties/${partyId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["watch-party-messages", partyId] });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: (status: "active" | "paused" | "ended") =>
      api(`/api/watch-parties/${partyId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["watch-party", partyId] });
    },
  });

  const broadcastSync = useCallback(
    (event: SyncEvent) => {
      if (!channelRef.current) return;
      channelRef.current.send({
        type: "broadcast",
        event: "sync",
        payload: event,
      });
    },
    [],
  );

  useEffect(() => {
    if (!isPartyIdValid) return;

    const channel = getPartyChannel(partyId);
    channelRef.current = channel;

    channel
      .on("broadcast", { event: "sync" }, (payload) => {
        setSyncEvents((prev) => [...prev.slice(-50), payload.payload as SyncEvent]);
      })
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState();
        setPresence(
          Object.fromEntries(
            Object.entries(state).map(([key, value]) => [
              key,
              (value as unknown as { username: string }[])[0],
            ]),
          ),
        );
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          setConnected(true);
          await channel.track({ online_at: new Date().toISOString() });
        }
      });

    return () => {
      channel.unsubscribe();
      channelRef.current = null;
      setConnected(false);
    };
  }, [partyId]);

  return {
    party: partyData?.party ?? null,
    participants: partyData?.participants ?? [],
    messages: messages ?? [],
    syncEvents,
    presence,
    connected,
    partyLoading,
    messagesLoading,
    isJoined: true,
    isHost: !!partyData?.party?.hostUserId,
    join: joinMutation.mutate,
    leave: leaveMutation.mutate,
    sendMessage: sendMessageMutation.mutate,
    updateStatus: updateStatusMutation.mutate,
    broadcastSync,
    isPending:
      joinMutation.isPending || leaveMutation.isPending || updateStatusMutation.isPending,
  };
}
