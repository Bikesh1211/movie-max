"use client";

import { ActionIcon, Box, Group, Loader, Text, TextInput } from "@mantine/core";
import { Clock, Search as SearchIcon, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { SuggestionRow } from "@/components/search/SuggestionRow";
import { useTypeahead } from "@/hooks/useTypeahead";
import type { MediaCardItem } from "@/lib/media/card-item";
import { useCatalog } from "@/lib/queries/catalog";
import { useRecentSearches } from "@/lib/queries/recent-searches";

const MAX_SUGGESTIONS = 7;
const MAX_RECENT_SHOWN = 5;

/**
 * The header search: an icon that grows into a field, with results
 * arriving underneath as they are typed.
 *
 * Collapsed by default so artwork owns the chrome, and it collapses
 * itself again once abandoned — a field left open across a session is a
 * permanent notch in the header for a task that is over.
 */
export function NavSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const recent = useRecentSearches();

  // Only fetched once the field is open, and only to fill the empty state.
  const { items: trending } = useCatalog(
    { kind: "movie", category: "trending" },
    { enabled: open, limit: MAX_SUGGESTIONS },
  );

  const close = useCallback(() => setOpen(false), []);

  const go = useCallback(
    (href: string) => {
      setOpen(false);
      router.push(href);
    },
    [router],
  );

  const submit = useCallback(
    (term: string) => {
      recent.add(term);
      go(`/search?q=${encodeURIComponent(term)}`);
    },
    [go, recent],
  );

  const select = useCallback(
    (item: MediaCardItem) => {
      recent.add(item.title);
      go(item.href);
    },
    [go, recent],
  );

  const typeahead = useTypeahead({
    limit: MAX_SUGGESTIONS,
    fallback: trending,
    onSelect: select,
    onSubmit: submit,
    onClose: close,
  });

  const { reset } = typeahead;
  useEffect(() => {
    if (open) inputRef.current?.focus();
    else reset();
  }, [open, reset]);

  // "/" is the web's search shortcut; ⌘K opens the full palette instead.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.isContentEditable) return;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      event.preventDefault();
      setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Clicking anywhere else puts the header back the way it was.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const node = containerRef.current;
      if (node && !node.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const showRecent = !typeahead.term && recent.terms.length > 0;
  const listId = "cine-nav-search-results";

  return (
    <Box ref={containerRef} className="cine-nav-search" data-open={open || undefined}>
      <ActionIcon
        variant="subtle"
        color="gray.0"
        aria-label="Search"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => (open ? inputRef.current?.focus() : setOpen(true))}
        className="cine-nav-search-toggle"
      >
        <SearchIcon size={20} />
      </ActionIcon>

      <Box className="cine-nav-search-field">
        <TextInput
          ref={inputRef}
          value={typeahead.query}
          onChange={(event) => typeahead.setQuery(event.currentTarget.value)}
          onKeyDown={typeahead.handleKeyDown}
          placeholder="Titles, people, genres"
          aria-label="Search titles, people and genres"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          tabIndex={open ? 0 : -1}
          size="sm"
          rightSection={
            typeahead.isLoading ? (
              <Loader size={14} color="gray.5" />
            ) : typeahead.query ? (
              <ActionIcon
                variant="subtle"
                color="gray.5"
                size="sm"
                aria-label="Clear search"
                onClick={() => {
                  typeahead.setQuery("");
                  inputRef.current?.focus();
                }}
              >
                <X size={14} />
              </ActionIcon>
            ) : null
          }
        />
      </Box>

      {open && (
        <Box className="cine-nav-search-panel" id={listId} role="listbox" aria-label="Search results">
          {showRecent && (
            <Group justify="space-between" px={14} pt={12} pb={4} wrap="nowrap">
              <Group gap={6}>
                <Clock size={13} aria-hidden style={{ opacity: 0.6 }} />
                <Text size="xs" c="dimmed" fw={700} tt="uppercase">
                  Recent
                </Text>
              </Group>
              <Text
                component="button"
                size="xs"
                c="dimmed"
                onClick={recent.clear}
                className="cine-linkish"
              >
                Clear
              </Text>
            </Group>
          )}

          {showRecent &&
            recent.terms.slice(0, MAX_RECENT_SHOWN).map((term) => (
              <Box key={term} className="cine-recent-row">
                <Box
                  component="button"
                  type="button"
                  onClick={() => submit(term)}
                  className="cine-recent-term"
                >
                  <SearchIcon size={13} aria-hidden style={{ opacity: 0.5 }} />
                  <Text size="sm" lineClamp={1}>
                    {term}
                  </Text>
                </Box>
                <ActionIcon
                  variant="subtle"
                  color="gray.5"
                  size="sm"
                  aria-label={`Remove ${term} from recent searches`}
                  onClick={() => recent.remove(term)}
                >
                  <X size={13} />
                </ActionIcon>
              </Box>
            ))}

          {!typeahead.term && (
            <Text size="xs" c="dimmed" fw={700} px={14} pt={12} pb={4} tt="uppercase">
              Trending
            </Text>
          )}

          {typeahead.suggestions.length === 0 && typeahead.term && !typeahead.isLoading ? (
            <Text size="sm" c="dimmed" p={16}>
              No matches for “{typeahead.term}”. Press Enter to search everything.
            </Text>
          ) : (
            typeahead.suggestions.map((item, index) => (
              <SuggestionRow
                key={`${item.kind}-${item.id}`}
                item={item}
                term={typeahead.term}
                highlighted={index === typeahead.highlighted}
                onSelect={() => select(item)}
                onHover={() => typeahead.setHighlighted(index)}
              />
            ))
          )}

          {typeahead.term && (
            <Box
              component="button"
              type="button"
              onClick={() => submit(typeahead.term)}
              className="cine-search-all"
            >
              See all results for “{typeahead.term}”
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
}
