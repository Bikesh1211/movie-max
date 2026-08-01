import { toCardItems, type MediaCardItem, type MediaKind } from "@/lib/media/card-item";
import type {
  TMDBMovieListItem,
  TMDBMultiSearchResult,
  TMDBSearchPersonResult,
  TMDBTVListItem,
} from "@/lib/tmdb/types";

export interface SearchGroup {
  kind: MediaKind;
  label: string;
  items: MediaCardItem[];
}

const GROUP_LABELS: Record<MediaKind, string> = {
  movie: "Movies",
  tv: "TV Shows",
  person: "People",
};

/**
 * Splits a `search/multi` payload into one normalised list per kind.
 *
 * TMDB returns three different record shapes in one array; every search
 * surface in the app needs the same split, so it happens once here
 * rather than in each of them.
 */
export function groupResults(results: TMDBMultiSearchResult[]): SearchGroup[] {
  const movies: TMDBMovieListItem[] = [];
  const shows: TMDBTVListItem[] = [];
  const people: TMDBSearchPersonResult[] = [];

  for (const result of results) {
    if (result.media_type === "movie") movies.push(result);
    else if (result.media_type === "tv") shows.push(result);
    else if (result.media_type === "person") people.push(result);
  }

  return (
    [
      { kind: "movie" as const, items: toCardItems(movies, "movie") },
      { kind: "tv" as const, items: toCardItems(shows, "tv") },
      { kind: "person" as const, items: toCardItems(people, "person") },
    ] satisfies { kind: MediaKind; items: MediaCardItem[] }[]
  )
    .filter((group) => group.items.length > 0)
    .map((group) => ({ ...group, label: GROUP_LABELS[group.kind] }));
}

/**
 * A flat, ranked shortlist for typeahead surfaces.
 *
 * Titles come before people: someone typing into a streaming search bar
 * is looking for something to watch far more often than for a filmography.
 */
export function suggestionsFrom(
  results: TMDBMultiSearchResult[] | undefined,
  limit: number,
): MediaCardItem[] {
  if (!results?.length) return [];
  return groupResults(results)
    .flatMap((group) => group.items)
    .slice(0, limit);
}

/** Narrows an already-filtered result list to a single kind. */
export function groupForKind(
  results: TMDBMultiSearchResult[],
  kind: MediaKind,
): SearchGroup[] {
  const items = toCardItems(
    results as unknown as
      | TMDBMovieListItem[]
      | TMDBTVListItem[]
      | TMDBSearchPersonResult[],
    kind,
  );
  if (!items.length) return [];
  return [{ kind, label: GROUP_LABELS[kind], items }];
}
