"use client";

import { useEffect, useRef } from "react";
import { useRecordWatchProgress } from "@/lib/queries/watch-progress";
import type { WatchMediaType } from "@/lib/watch-progress/types";

export interface WatchSessionMedia {
  mediaType: WatchMediaType;
  mediaId: number;
  title: string;
  posterPath?: string | null;
  backdropPath?: string | null;
  season?: number | null;
  episode?: number | null;
  episodeTitle?: string | null;
  stillPath?: string | null;
  /** TMDB runtime, used to draw the progress bar and detect completion. */
  durationSeconds?: number | null;
  /** Seconds already watched, so resuming continues rather than restarts. */
  initialPositionSeconds?: number;
}

const TICK_MS = 5_000;
const FLUSH_EVERY_TICKS = 3; // Persist roughly every 15 seconds.

/** Identifies the thing being watched; a change restarts the session. */
function sessionKeyOf(media: WatchSessionMedia | null): string | null {
  if (!media) return null;
  return [media.mediaType, media.mediaId, media.season ?? "", media.episode ?? ""].join(":");
}

/**
 * Tracks how long a title has been actively playing.
 *
 * The streams are third-party iframes with no playback API, so elapsed
 * wall-clock time with the player open and the tab visible is the only
 * signal available. It's an approximation — good enough to order
 * Continue Watching, draw a progress bar, and mark a title finished,
 * and it deliberately stops counting while the tab is backgrounded so
 * leaving a tab open overnight doesn't mark everything watched.
 */
export function useWatchSession(active: boolean, media: WatchSessionMedia | null) {
  const record = useRecordWatchProgress();
  const elapsed = useRef(0);
  const ticks = useRef(0);

  // Read through refs so metadata updates (a title arriving late from
  // TMDB) don't restart the timer.
  const mediaRef = useRef(media);
  const mutateRef = useRef(record.mutate);

  useEffect(() => {
    mediaRef.current = media;
    mutateRef.current = record.mutate;
  });

  const sessionKey = sessionKeyOf(media);

  useEffect(() => {
    if (!active || !sessionKey) return;

    elapsed.current = mediaRef.current?.initialPositionSeconds ?? 0;
    ticks.current = 0;

    const flush = () => {
      const current = mediaRef.current;
      if (!current || elapsed.current <= 0) return;
      mutateRef.current({
        mediaType: current.mediaType,
        mediaId: current.mediaId,
        title: current.title,
        posterPath: current.posterPath ?? null,
        backdropPath: current.backdropPath ?? null,
        season: current.season ?? null,
        episode: current.episode ?? null,
        episodeTitle: current.episodeTitle ?? null,
        stillPath: current.stillPath ?? null,
        positionSeconds: Math.round(elapsed.current),
        durationSeconds: current.durationSeconds ?? null,
      });
    };

    const interval = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      elapsed.current += TICK_MS / 1000;
      ticks.current += 1;
      if (ticks.current % FLUSH_EVERY_TICKS === 0) flush();
    }, TICK_MS);

    // Seed a first tick so the title joins Continue Watching on open
    // even if the viewer bails out after a few seconds.
    elapsed.current += 1;
    flush();

    return () => {
      clearInterval(interval);
      flush();
    };
  }, [active, sessionKey]);
}
