import {
  entryKey,
  isCompleted,
  type WatchProgressEntry,
  type WatchProgressUpdate,
  type WatchMediaType,
} from "./types";

const STORAGE_KEY = "cinelinq:continue-watching";
const MAX_ENTRIES = 24;

/**
 * Continue Watching for signed-out visitors.
 *
 * The app is guest-first, so resuming has to work before sign-in. These
 * entries live only in the browser; `useContinueWatching` uploads and
 * clears them the first time the visitor signs in, so guest progress
 * survives account creation.
 */
function read(): WatchProgressEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as WatchProgressEntry[]) : [];
  } catch {
    return [];
  }
}

function write(entries: WatchProgressEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Private mode or a full quota — Continue Watching degrades to
    // session-only rather than breaking playback.
  }
}

export function listLocalProgress(): WatchProgressEntry[] {
  return read()
    .filter((entry) => !entry.completed)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function saveLocalProgress(update: WatchProgressUpdate): WatchProgressEntry {
  const entries = read();
  const key = entryKey(update.mediaType, update.mediaId);
  const existing = entries.find(
    (entry) => entryKey(entry.mediaType, entry.mediaId) === key,
  );

  const merged: WatchProgressEntry = {
    mediaType: update.mediaType,
    mediaId: update.mediaId,
    title: update.title,
    posterPath: update.posterPath ?? existing?.posterPath ?? null,
    backdropPath: update.backdropPath ?? existing?.backdropPath ?? null,
    season: update.season ?? null,
    episode: update.episode ?? null,
    episodeTitle: update.episodeTitle ?? null,
    stillPath: update.stillPath ?? null,
    positionSeconds: Math.max(0, Math.round(update.positionSeconds)),
    durationSeconds: update.durationSeconds ?? existing?.durationSeconds ?? null,
    completed: isCompleted(update.positionSeconds, update.durationSeconds),
    updatedAt: new Date().toISOString(),
  };

  const next = [
    merged,
    ...entries.filter((entry) => entryKey(entry.mediaType, entry.mediaId) !== key),
  ].slice(0, MAX_ENTRIES);

  write(next);
  return merged;
}

export function removeLocalProgress(mediaType: WatchMediaType, mediaId: number): void {
  const key = entryKey(mediaType, mediaId);
  write(read().filter((entry) => entryKey(entry.mediaType, entry.mediaId) !== key));
}

export function clearLocalProgress(): void {
  write([]);
}
