const STORAGE_KEY = "cinelinq:recent-searches";
const MAX_RECENT = 8;

/**
 * Recent searches, per browser.
 *
 * Deliberately not synced to an account — search history is the kind of
 * thing people expect to stay on the device they typed it on, and it
 * keeps the feature working for signed-out visitors.
 */
export function listRecentSearches(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]).slice(0, MAX_RECENT) : [];
  } catch {
    return [];
  }
}

export function addRecentSearch(term: string): string[] {
  const trimmed = term.trim();
  if (trimmed.length < 2) return listRecentSearches();

  const next = [
    trimmed,
    ...listRecentSearches().filter(
      (item) => item.toLowerCase() !== trimmed.toLowerCase(),
    ),
  ].slice(0, MAX_RECENT);

  persist(next);
  return next;
}

export function removeRecentSearch(term: string): string[] {
  const next = listRecentSearches().filter((item) => item !== term);
  persist(next);
  return next;
}

export function clearRecentSearches(): string[] {
  persist([]);
  return [];
}

function persist(terms: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(terms));
  } catch {
    // Storage unavailable — recent searches degrade to session-only.
  }
}
