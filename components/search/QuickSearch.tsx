"use client";

import { Box, Kbd, Loader, Modal, Text, TextInput } from "@mantine/core";
import { Search as SearchIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { SuggestionRow } from "@/components/search/SuggestionRow";
import { useTypeahead } from "@/hooks/useTypeahead";
import type { MediaCardItem } from "@/lib/media/card-item";
import { useCatalog } from "@/lib/queries/catalog";
import { useRecentSearches } from "@/lib/queries/recent-searches";

const MAX_SUGGESTIONS = 7;

/**
 * Command-palette search, opened with ⌘K / Ctrl+K from anywhere.
 *
 * Behaviour is shared with the header field via `useTypeahead`, so the
 * keyboard habits are identical; only the presentation differs. This one
 * is the "I know what I want" surface — bigger target, no chrome to
 * dismiss first.
 */
export function QuickSearch() {
  const router = useRouter();
  const [opened, setOpened] = useState(false);
  const recent = useRecentSearches();

  const { items: trending } = useCatalog(
    { kind: "movie", category: "trending" },
    { enabled: opened, limit: MAX_SUGGESTIONS },
  );

  const close = useCallback(() => setOpened(false), []);

  const go = useCallback(
    (href: string) => {
      setOpened(false);
      router.push(href);
    },
    [router],
  );

  const typeahead = useTypeahead({
    limit: MAX_SUGGESTIONS,
    fallback: trending,
    onSelect: useCallback(
      (item: MediaCardItem) => {
        recent.add(item.title);
        go(item.href);
      },
      [go, recent],
    ),
    onSubmit: useCallback(
      (term: string) => {
        recent.add(term);
        go(`/search?q=${encodeURIComponent(term)}`);
      },
      [go, recent],
    ),
    onClose: close,
  });

  const { reset } = typeahead;
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const isShortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      if (!isShortcut) return;
      event.preventDefault();
      setOpened((current) => !current);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    if (!opened) reset();
  }, [opened, reset]);

  return (
    <Modal
      opened={opened}
      onClose={close}
      withCloseButton={false}
      size="lg"
      padding={0}
      yOffset="12vh"
      transitionProps={{ transition: "pop", duration: 180 }}
      styles={{
        content: {
          background: "var(--mantine-color-body)",
          border: "1px solid var(--cine-hairline)",
          overflow: "hidden",
        },
      }}
    >
      <TextInput
        value={typeahead.query}
        onChange={(event) => typeahead.setQuery(event.currentTarget.value)}
        onKeyDown={typeahead.handleKeyDown}
        placeholder="Search movies, TV shows and people…"
        aria-label="Quick search"
        role="combobox"
        aria-expanded
        aria-controls="cine-quick-search-results"
        aria-autocomplete="list"
        autoFocus
        size="lg"
        variant="unstyled"
        leftSection={<SearchIcon size={20} />}
        rightSection={typeahead.isLoading ? <Loader size={16} /> : <Kbd size="xs">esc</Kbd>}
        rightSectionWidth={54}
        styles={{
          input: { fontSize: 17, height: 60, paddingInline: 8 },
          section: { paddingInline: 12 },
        }}
      />

      <Box style={{ borderTop: "1px solid var(--cine-hairline)" }}>
        {!typeahead.term && (
          <Text size="xs" c="dimmed" fw={700} px={14} pt={14} pb={4} tt="uppercase">
            Trending
          </Text>
        )}

        <Box role="listbox" aria-label="Search suggestions" id="cine-quick-search-results" pb={8}>
          {typeahead.suggestions.length === 0 ? (
            <Text size="sm" c="dimmed" p={20}>
              {typeahead.isLoading
                ? "Searching…"
                : "No matches. Press Enter to search everything."}
            </Text>
          ) : (
            typeahead.suggestions.map((item, index) => (
              <SuggestionRow
                key={`${item.kind}-${item.id}`}
                item={item}
                term={typeahead.term}
                highlighted={index === typeahead.highlighted}
                onSelect={() => {
                  recent.add(item.title);
                  go(item.href);
                }}
                onHover={() => typeahead.setHighlighted(index)}
              />
            ))
          )}
        </Box>
      </Box>
    </Modal>
  );
}
