"use client";

import { useDebouncedValue } from "@mantine/hooks";
import { useCallback, useMemo, useState, type KeyboardEvent } from "react";
import type { MediaCardItem } from "@/lib/media/card-item";
import { useSearch } from "@/lib/queries/search";
import { suggestionsFrom } from "@/lib/search/suggestions";
import type { TMDBMultiSearchResult } from "@/lib/tmdb/types";

/** Long enough to skip intermediate keystrokes, short enough to feel live. */
const DEBOUNCE_MS = 200;

interface UseTypeaheadOptions {
  limit: number;
  /** Shown before anything has been typed — trending, usually. */
  fallback?: MediaCardItem[];
  onSelect: (item: MediaCardItem) => void;
  onSubmit: (term: string) => void;
  onClose: () => void;
}

export interface Typeahead {
  query: string;
  setQuery: (value: string) => void;
  /** The debounced, trimmed term the results actually reflect. */
  term: string;
  suggestions: MediaCardItem[];
  isLoading: boolean;
  /** Always a valid index into `suggestions`, or 0 when it is empty. */
  highlighted: number;
  setHighlighted: (index: number) => void;
  handleKeyDown: (event: KeyboardEvent) => void;
  reset: () => void;
}

/**
 * The behaviour shared by every typeahead in the app: debounced querying,
 * a roving selection driven by the arrow keys, Enter to open the
 * selection or fall through to a full search, and Escape to dismiss.
 *
 * The header bar and the command palette present this very differently
 * but behave identically, which is the point — a keyboard habit learned
 * in one works in the other.
 */
export function useTypeahead({
  limit,
  fallback,
  onSelect,
  onSubmit,
  onClose,
}: UseTypeaheadOptions): Typeahead {
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState(0);
  const [term] = useDebouncedValue(query.trim(), DEBOUNCE_MS);

  const { data: results, isLoading } = useSearch(term, "all");

  const suggestions = useMemo(() => {
    if (!term) return fallback?.slice(0, limit) ?? [];
    return suggestionsFrom(results as TMDBMultiSearchResult[] | undefined, limit);
  }, [term, results, fallback, limit]);

  // A shrinking result set must never strand the selection out of range.
  const safeHighlight = suggestions.length ? highlighted % suggestions.length : 0;

  const reset = useCallback(() => {
    setQuery("");
    setHighlighted(0);
  }, []);

  const move = useCallback(
    (delta: number) => {
      setHighlighted((current) => {
        if (!suggestions.length) return 0;
        return (current + delta + suggestions.length) % suggestions.length;
      });
    },
    [suggestions.length],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        move(1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        move(-1);
      } else if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "Enter") {
        event.preventDefault();
        const target = suggestions[safeHighlight];
        if (target) onSelect(target);
        else if (term) onSubmit(term);
      }
    },
    [move, onClose, onSelect, onSubmit, suggestions, safeHighlight, term],
  );

  const update = useCallback((value: string) => {
    setQuery(value);
    setHighlighted(0);
  }, []);

  return {
    query,
    setQuery: update,
    term,
    suggestions,
    isLoading: isLoading && term.length > 0,
    highlighted: safeHighlight,
    setHighlighted,
    handleKeyDown,
    reset,
  };
}
