"use client";

import { Box, Group, Kbd, Modal, Text, TextInput } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { Film, Search as SearchIcon, Tv, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { MediaImage } from "@/components/ui/MediaImage";
import { toCardItems, type MediaCardItem } from "@/lib/media/card-item";
import { useCatalog } from "@/lib/queries/catalog";
import { useSearch } from "@/lib/queries/search";
import { tmdbImage } from "@/lib/tmdb/client";
import type {
  TMDBMovieListItem,
  TMDBMultiSearchResult,
  TMDBSearchPersonResult,
  TMDBTVListItem,
} from "@/lib/tmdb/types";

const MAX_SUGGESTIONS = 7;

const KIND_ICON = { movie: Film, tv: Tv, person: User } as const;
const KIND_LABEL = { movie: "Movie", tv: "TV", person: "Person" } as const;

function suggestionsFrom(results: TMDBMultiSearchResult[]): MediaCardItem[] {
  const movies: TMDBMovieListItem[] = [];
  const shows: TMDBTVListItem[] = [];
  const people: TMDBSearchPersonResult[] = [];

  for (const result of results) {
    if (result.media_type === "movie") movies.push(result);
    else if (result.media_type === "tv") shows.push(result);
    else if (result.media_type === "person") people.push(result);
  }

  return [
    ...toCardItems(movies, "movie"),
    ...toCardItems(shows, "tv"),
    ...toCardItems(people, "person"),
  ].slice(0, MAX_SUGGESTIONS);
}

/**
 * Command-palette search, opened with ⌘K / Ctrl+K from anywhere.
 *
 * Arrow keys move a roving selection, Enter opens it, Escape closes —
 * so a title is reachable without ever touching the mouse.
 */
export function QuickSearch() {
  const router = useRouter();
  const [opened, setOpened] = useState(false);
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState(0);
  const [debouncedQuery] = useDebouncedValue(query.trim(), 220);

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

  const { data: rawResults, isLoading } = useSearch(debouncedQuery, "all");
  const { items: trending } = useCatalog(
    { kind: "movie", category: "trending" },
    { enabled: opened, limit: MAX_SUGGESTIONS },
  );

  const suggestions = useMemo(() => {
    if (!debouncedQuery) return trending;
    return suggestionsFrom((rawResults ?? []) as TMDBMultiSearchResult[]);
  }, [debouncedQuery, rawResults, trending]);

  const close = useCallback(() => {
    setOpened(false);
    setQuery("");
    setHighlighted(0);
  }, []);

  const go = useCallback(
    (href: string) => {
      close();
      router.push(href);
    },
    [close, router],
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setHighlighted((current) =>
          suggestions.length ? (current + 1) % suggestions.length : 0,
        );
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setHighlighted((current) =>
          suggestions.length ? (current - 1 + suggestions.length) % suggestions.length : 0,
        );
      } else if (event.key === "Enter") {
        event.preventDefault();
        const target = suggestions[highlighted];
        if (target) go(target.href);
        else if (debouncedQuery) go(`/search?q=${encodeURIComponent(debouncedQuery)}`);
      }
    },
    [suggestions, highlighted, go, debouncedQuery],
  );

  const safeHighlight = suggestions.length ? highlighted % suggestions.length : 0;

  return (
    <Modal
      opened={opened}
      onClose={close}
      withCloseButton={false}
      size="lg"
      padding={0}
      yOffset="12vh"
      styles={{
        content: {
          background: "var(--mantine-color-body)",
          border: "1px solid var(--cine-hairline)",
          overflow: "hidden",
        },
      }}
    >
      <TextInput
        value={query}
        onChange={(event) => {
          setQuery(event.currentTarget.value);
          setHighlighted(0);
        }}
        onKeyDown={handleKeyDown}
        placeholder="Search movies, TV shows and people…"
        aria-label="Quick search"
        autoFocus
        size="lg"
        variant="unstyled"
        leftSection={<SearchIcon size={20} />}
        rightSection={<Kbd size="xs">esc</Kbd>}
        rightSectionWidth={54}
        styles={{
          input: { fontSize: 17, height: 60, paddingInline: 8 },
          section: { paddingInline: 12 },
        }}
      />

      <Box style={{ borderTop: "1px solid var(--cine-hairline)" }}>
        {!debouncedQuery && (
          <Text size="xs" c="dimmed" fw={600} px={16} pt={14} pb={6} tt="uppercase">
            Trending
          </Text>
        )}

        {isLoading && debouncedQuery ? (
          <Text size="sm" c="dimmed" p={20}>
            Searching…
          </Text>
        ) : suggestions.length === 0 ? (
          <Text size="sm" c="dimmed" p={20}>
            No matches. Press Enter to search everything.
          </Text>
        ) : (
          <Box role="listbox" aria-label="Search suggestions" pb={8}>
            {suggestions.map((item, index) => (
              <SuggestionRow
                key={`${item.kind}-${item.id}`}
                item={item}
                highlighted={index === safeHighlight}
                onSelect={() => go(item.href)}
                onHover={() => setHighlighted(index)}
              />
            ))}
          </Box>
        )}
      </Box>
    </Modal>
  );
}

function SuggestionRow({
  item,
  highlighted,
  onSelect,
  onHover,
}: {
  item: MediaCardItem;
  highlighted: boolean;
  onSelect: () => void;
  onHover: () => void;
}) {
  const Icon = KIND_ICON[item.kind];
  const artwork =
    item.kind === "person"
      ? tmdbImage.profile(item.posterPath, "w185")
      : tmdbImage.poster(item.posterPath, "w154");

  return (
    <Box
      component="button"
      type="button"
      role="option"
      aria-selected={highlighted}
      onClick={onSelect}
      onMouseEnter={onHover}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        width: "100%",
        padding: "10px 16px",
        border: "none",
        background: highlighted ? "var(--cine-layer-2)" : "transparent",
        cursor: "pointer",
        textAlign: "left",
        color: "inherit",
      }}
    >
      <Box
        style={{
          position: "relative",
          width: 38,
          height: 56,
          flexShrink: 0,
          borderRadius: 6,
          overflow: "hidden",
          background: "var(--cine-layer-2)",
        }}
      >
        <MediaImage
          src={artwork}
          alt=""
          sizes="38px"
          fallbackIcon={item.kind === "person" ? "person" : "film"}
        />
      </Box>

      <Box style={{ minWidth: 0, flex: 1 }}>
        <Text size="sm" fw={600} lineClamp={1}>
          {item.title}
        </Text>
        <Group gap={6} mt={2} wrap="nowrap">
          <Icon size={12} color="var(--mantine-color-dimmed)" />
          <Text size="xs" c="dimmed" lineClamp={1}>
            {[KIND_LABEL[item.kind], item.year, item.subtitle]
              .filter(Boolean)
              .join("  ·  ")}
          </Text>
        </Group>
      </Box>
    </Box>
  );
}
