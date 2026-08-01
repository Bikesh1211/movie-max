"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import {
  addRecentSearch,
  clearRecentSearches,
  listRecentSearches,
  removeRecentSearch,
} from "@/lib/search/recent-searches";

const RECENT_SEARCHES_KEY = ["recent-searches"] as const;

export interface RecentSearches {
  terms: string[];
  add: (term: string) => void;
  remove: (term: string) => void;
  clear: () => void;
}

/**
 * Recent searches, shared by every search surface.
 *
 * They live in localStorage, but reading them through the query cache
 * keeps the first client render identical to the server's — a direct
 * read would hydrate a list the server never rendered — and gives the
 * header, the palette and the search page one store to publish into, so
 * a term typed in one appears in the others immediately.
 */
export function useRecentSearches(): RecentSearches {
  const queryClient = useQueryClient();

  const { data: terms = [] } = useQuery({
    queryKey: RECENT_SEARCHES_KEY,
    queryFn: () => listRecentSearches(),
    staleTime: Infinity,
  });

  const publish = useCallback(
    (next: string[]) => queryClient.setQueryData(RECENT_SEARCHES_KEY, next),
    [queryClient],
  );

  return {
    terms,
    add: useCallback((term: string) => publish(addRecentSearch(term)), [publish]),
    remove: useCallback((term: string) => publish(removeRecentSearch(term)), [publish]),
    clear: useCallback(() => publish(clearRecentSearches()), [publish]),
  };
}
