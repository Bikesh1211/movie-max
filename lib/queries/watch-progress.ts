"use client";

import { useAuth } from "@clerk/nextjs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { api } from "./client";
import {
  clearLocalProgress,
  listLocalProgress,
  removeLocalProgress,
  saveLocalProgress,
} from "@/lib/watch-progress/local-store";
import type {
  WatchMediaType,
  WatchProgressEntry,
  WatchProgressUpdate,
} from "@/lib/watch-progress/types";

const ENDPOINT = "/api/watch-progress";

export const watchProgressKeys = {
  all: ["watch-progress"] as const,
  remote: () => [...watchProgressKeys.all, "remote"] as const,
  local: () => [...watchProgressKeys.all, "local"] as const,
};

/**
 * Continue Watching, wherever it lives.
 *
 * Signed-in visitors read from the database; guests read from local
 * storage. On first authenticated load any guest entries are uploaded
 * and cleared, so signing up doesn't wipe what you were watching.
 */
export function useContinueWatching() {
  const { isSignedIn, isLoaded } = useAuth();
  const queryClient = useQueryClient();
  const migrated = useRef(false);

  const remote = useQuery({
    queryKey: watchProgressKeys.remote(),
    queryFn: () => api<{ data: WatchProgressEntry[] }>(ENDPOINT),
    select: (res) => res.data,
    enabled: isLoaded && !!isSignedIn,
    staleTime: 30_000,
  });

  const local = useQuery({
    queryKey: watchProgressKeys.local(),
    queryFn: async () => listLocalProgress(),
    enabled: isLoaded && !isSignedIn,
    staleTime: 0,
  });

  useEffect(() => {
    if (!isLoaded || !isSignedIn || migrated.current) return;
    const pending = listLocalProgress();
    if (pending.length === 0) {
      migrated.current = true;
      return;
    }

    migrated.current = true;
    void api(ENDPOINT, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pending),
    })
      .then(() => {
        clearLocalProgress();
        return queryClient.invalidateQueries({ queryKey: watchProgressKeys.remote() });
      })
      .catch(() => {
        // Keep the local copy so the next session can retry.
        migrated.current = false;
      });
  }, [isLoaded, isSignedIn, queryClient]);

  const entries = (isSignedIn ? remote.data : local.data) ?? [];

  return {
    entries,
    isLoading: !isLoaded || (isSignedIn ? remote.isLoading : local.isLoading),
  };
}

/** Reports a playback heartbeat to whichever store is active. */
export function useRecordWatchProgress() {
  const { isSignedIn } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (update: WatchProgressUpdate) => {
      if (!isSignedIn) {
        saveLocalProgress(update);
        return;
      }
      await api(ENDPOINT, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(update),
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: watchProgressKeys.all });
    },
  });
}

export function useRemoveWatchProgress() {
  const { isSignedIn } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      mediaType,
      mediaId,
    }: {
      mediaType: WatchMediaType;
      mediaId: number;
    }) => {
      if (!isSignedIn) {
        removeLocalProgress(mediaType, mediaId);
        return;
      }
      await api(`${ENDPOINT}?mediaType=${mediaType}&mediaId=${mediaId}`, {
        method: "DELETE",
      });
    },
    onMutate: async ({ mediaType, mediaId }) => {
      // The card should vanish the moment it's dismissed.
      const key = isSignedIn ? watchProgressKeys.remote() : watchProgressKeys.local();
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData(key);
      queryClient.setQueryData(key, (current: unknown) => {
        const list = isSignedIn
          ? (current as { data: WatchProgressEntry[] } | undefined)?.data
          : (current as WatchProgressEntry[] | undefined);
        const filtered = (list ?? []).filter(
          (entry) => !(entry.mediaType === mediaType && entry.mediaId === mediaId),
        );
        return isSignedIn ? { data: filtered } : filtered;
      });
      return { previous, key };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(context.key, context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: watchProgressKeys.all });
    },
  });
}
