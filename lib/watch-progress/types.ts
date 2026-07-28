export type WatchMediaType = "movie" | "tv";

/**
 * A resumable title.
 *
 * Streams come from third-party iframe embeds with no playback API, so
 * `positionSeconds` is measured as time spent with the player open and
 * visible — an approximation of how far the viewer got, not a frame-
 * accurate seek point. It's accurate enough to order the rail, draw a
 * progress bar, and decide when something counts as finished.
 */
export interface WatchProgressEntry {
  mediaType: WatchMediaType;
  mediaId: number;
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  season: number | null;
  episode: number | null;
  episodeTitle: string | null;
  stillPath: string | null;
  positionSeconds: number;
  durationSeconds: number | null;
  completed: boolean;
  updatedAt: string;
}

/** The payload a player sends when reporting a heartbeat. */
export interface WatchProgressUpdate {
  mediaType: WatchMediaType;
  mediaId: number;
  title: string;
  posterPath?: string | null;
  backdropPath?: string | null;
  season?: number | null;
  episode?: number | null;
  episodeTitle?: string | null;
  stillPath?: string | null;
  positionSeconds: number;
  durationSeconds?: number | null;
}

/** Past this fraction of the runtime a title is treated as watched. */
export const COMPLETION_THRESHOLD = 0.92;

/** Below this, resuming isn't meaningfully different from starting over. */
export const MIN_RESUMABLE_SECONDS = 60;

export function progressPercent(entry: WatchProgressEntry): number {
  if (!entry.durationSeconds || entry.durationSeconds <= 0) return 0;
  return Math.min(100, (entry.positionSeconds / entry.durationSeconds) * 100);
}

export function isCompleted(
  positionSeconds: number,
  durationSeconds: number | null | undefined,
): boolean {
  if (!durationSeconds || durationSeconds <= 0) return false;
  return positionSeconds / durationSeconds >= COMPLETION_THRESHOLD;
}

export function timeRemainingLabel(entry: WatchProgressEntry): string | null {
  if (!entry.durationSeconds) return null;
  const remaining = entry.durationSeconds - entry.positionSeconds;
  if (remaining <= 0) return null;
  const minutes = Math.ceil(remaining / 60);
  if (minutes < 60) return `${minutes} min left`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ${minutes % 60}m left`;
}

/** Where the play button on a Continue Watching card should land. */
export function resumeHref(entry: WatchProgressEntry): string {
  const base = entry.mediaType === "movie" ? `/movies/${entry.mediaId}` : `/tv/${entry.mediaId}`;
  const params = new URLSearchParams({ play: "1" });
  if (entry.mediaType === "tv" && entry.season != null && entry.episode != null) {
    params.set("s", String(entry.season));
    params.set("e", String(entry.episode));
  }
  if (entry.positionSeconds >= MIN_RESUMABLE_SECONDS) {
    params.set("t", String(Math.floor(entry.positionSeconds)));
  }
  return `${base}?${params.toString()}`;
}

/** Second line on a Continue Watching card. */
export function watchProgressMeta(entry: WatchProgressEntry): string {
  const parts: string[] = [];
  if (entry.mediaType === "tv" && entry.season != null && entry.episode != null) {
    parts.push(`S${entry.season} E${entry.episode}`);
  }
  const remaining = timeRemainingLabel(entry);
  if (remaining) parts.push(remaining);
  return parts.join("  ·  ") || "Resume";
}

export function entryKey(mediaType: WatchMediaType, mediaId: number): string {
  return `${mediaType}:${mediaId}`;
}
