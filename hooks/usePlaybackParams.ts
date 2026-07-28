"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

export interface PlaybackParams {
  /** `?play=1` — arrived from a Play button or a Continue Watching card. */
  autoPlay: boolean;
  season: number | null;
  episode: number | null;
  /** `?t=` — seconds already watched, carried over from the resume card. */
  resumeSeconds: number;
}

function positiveInt(value: string | null): number | null {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : null;
}

/**
 * Reads the playback deep-link that hero Play buttons and Continue
 * Watching cards emit: `?play=1&s=2&e=4&t=930`.
 */
export function usePlaybackParams(): PlaybackParams {
  const searchParams = useSearchParams();
  const play = searchParams.get("play");
  const season = searchParams.get("s");
  const episode = searchParams.get("e");
  const time = searchParams.get("t");

  return useMemo(
    () => ({
      autoPlay: play === "1",
      season: positiveInt(season),
      episode: positiveInt(episode),
      resumeSeconds: positiveInt(time) ?? 0,
    }),
    [play, season, episode, time],
  );
}
