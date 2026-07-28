"use client";

import {
  ActionIcon,
  Box,
  Button,
  Group,
  SegmentedControl,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { Clock, Search as SearchIcon, TrendingUp, X } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { MediaGrid } from "@/components/ui/MediaGrid";
import { MediaRail } from "@/components/ui/MediaRail";
import {
  toCardItems,
  type MediaCardItem,
  type MediaKind,
} from "@/lib/media/card-item";
import { useCatalog } from "@/lib/queries/catalog";
import { useSearch } from "@/lib/queries/search";
import {
  addRecentSearch,
  clearRecentSearches,
  listRecentSearches,
  removeRecentSearch,
} from "@/lib/search/recent-searches";
import type {
  TMDBMovieListItem,
  TMDBMultiSearchResult,
  TMDBSearchPersonResult,
  TMDBTVListItem,
} from "@/lib/tmdb/types";

const FILTERS = [
  { label: "All", value: "all" },
  { label: "Movies", value: "movie" },
  { label: "TV Shows", value: "tv" },
  { label: "People", value: "person" },
] as const;

type Filter = (typeof FILTERS)[number]["value"];

const RECENT_SEARCHES_KEY = ["recent-searches"] as const;

const GROUP_LABELS: Record<MediaKind, string> = {
  movie: "Movies",
  tv: "TV Shows",
  person: "People",
};

/** Splits `search/multi` results into one normalised list per kind. */
function groupResults(results: TMDBMultiSearchResult[]) {
  const movies: TMDBMovieListItem[] = [];
  const shows: TMDBTVListItem[] = [];
  const people: TMDBSearchPersonResult[] = [];

  for (const result of results) {
    if (result.media_type === "movie") movies.push(result);
    else if (result.media_type === "tv") shows.push(result);
    else if (result.media_type === "person") people.push(result);
  }

  return [
    { kind: "movie" as const, items: toCardItems(movies, "movie") },
    { kind: "tv" as const, items: toCardItems(shows, "tv") },
    { kind: "person" as const, items: toCardItems(people, "person") },
  ].filter((group) => group.items.length > 0);
}

export default function SearchPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";

  const [query, setQuery] = useState(initialQuery);
  const [filter, setFilter] = useState<Filter>("all");
  const [debouncedQuery] = useDebouncedValue(query.trim(), 280);

  // Recent searches live in localStorage. Reading them through the
  // query cache keeps the first client render identical to the server's
  // and gives every writer one place to publish updates.
  const queryClient = useQueryClient();
  const { data: recent = [] } = useQuery({
    queryKey: RECENT_SEARCHES_KEY,
    queryFn: async () => listRecentSearches(),
    staleTime: Infinity,
  });

  const publishRecent = useCallback(
    (terms: string[]) => {
      queryClient.setQueryData(RECENT_SEARCHES_KEY, terms);
    },
    [queryClient],
  );

  const { data: rawResults, isLoading } = useSearch(debouncedQuery, filter);
  const { items: trendingItems } = useCatalog(
    { kind: "movie", category: "trending" },
    { limit: 12 },
  );

  // Persist the term once it has settled and actually matched something.
  useEffect(() => {
    if (debouncedQuery.length < 2 || isLoading || !rawResults?.length) return;
    publishRecent(addRecentSearch(debouncedQuery));
  }, [debouncedQuery, isLoading, rawResults, publishRecent]);

  const groups = useMemo(() => {
    const results = (rawResults ?? []) as TMDBMultiSearchResult[];
    if (filter === "all") return groupResults(results);
    const kind = filter satisfies MediaKind;
    return [
      {
        kind,
        items: toCardItems(
          results as unknown as
            | TMDBMovieListItem[]
            | TMDBTVListItem[]
            | TMDBSearchPersonResult[],
          kind,
        ),
      },
    ].filter((group) => group.items.length > 0);
  }, [rawResults, filter]);

  const totalResults = groups.reduce((sum, group) => sum + group.items.length, 0);

  const runSearch = useCallback(
    (term: string) => {
      setQuery(term);
      router.replace(`/search?q=${encodeURIComponent(term)}`, { scroll: false });
    },
    [router],
  );

  const hasQuery = debouncedQuery.length > 0;
  const showEmptyState = hasQuery && !isLoading && totalResults === 0;

  return (
    <Box component="main" px="var(--cine-gutter)" pt="clamp(24px, 4vh, 48px)" pb={96}>
      <Box maw={880} mx="auto">
        <Title order={1} style={{ fontFamily: "var(--font-display)" }}>
          Search
        </Title>
        <Text c="dimmed" mt={8} size="lg">
          Find movies, TV shows and the people who make them.
        </Text>

        <TextInput
          mt="xl"
          size="xl"
          radius="xl"
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
          placeholder="Search for a title, actor or director…"
          aria-label="Search movies, TV shows and people"
          autoFocus
          leftSection={<SearchIcon size={20} />}
          rightSection={
            query ? (
              <ActionIcon
                variant="subtle"
                radius="xl"
                onClick={() => setQuery("")}
                aria-label="Clear search"
              >
                <X size={18} />
              </ActionIcon>
            ) : null
          }
          styles={{
            input: {
              background: "var(--cine-layer-2)",
              border: "1px solid var(--cine-hairline)",
              fontSize: 18,
            },
          }}
        />

        {hasQuery && (
          <SegmentedControl
            mt="lg"
            fullWidth
            radius="xl"
            value={filter}
            onChange={(value) => setFilter(value as Filter)}
            data={FILTERS.map((option) => ({ ...option }))}
            styles={{ root: { background: "var(--cine-layer-1)" } }}
          />
        )}
      </Box>

      {!hasQuery && (
        <Box maw={880} mx="auto" mt={48}>
          {recent.length > 0 && (
            <Box mb={48}>
              <Group justify="space-between" mb="md">
                <Group gap={8}>
                  <Clock size={18} />
                  <Title order={4} style={{ fontFamily: "var(--font-display)" }}>
                    Recent Searches
                  </Title>
                </Group>
                <Button
                  variant="subtle"
                  size="compact-sm"
                  color="gray"
                  onClick={() => publishRecent(clearRecentSearches())}
                >
                  Clear all
                </Button>
              </Group>

              <Group gap={10}>
                {recent.map((term) => (
                  <Group
                    key={term}
                    gap={4}
                    wrap="nowrap"
                    style={{
                      background: "var(--cine-layer-1)",
                      border: "1px solid var(--cine-hairline)",
                      borderRadius: 999,
                      paddingInlineStart: 16,
                      paddingInlineEnd: 6,
                      paddingBlock: 4,
                    }}
                  >
                    <Text
                      component="button"
                      size="sm"
                      onClick={() => runSearch(term)}
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "inherit",
                        padding: 0,
                        font: "inherit",
                      }}
                    >
                      {term}
                    </Text>
                    <ActionIcon
                      variant="subtle"
                      color="gray"
                      radius="xl"
                      size="sm"
                      aria-label={`Remove ${term} from recent searches`}
                      onClick={() => publishRecent(removeRecentSearch(term))}
                    >
                      <X size={13} />
                    </ActionIcon>
                  </Group>
                ))}
              </Group>
            </Box>
          )}

          <Group gap={8} mb="xs">
            <TrendingUp size={18} />
            <Title order={4} style={{ fontFamily: "var(--font-display)" }}>
              Trending Searches
            </Title>
          </Group>
          <Group gap={10}>
            {trendingItems.slice(0, 8).map((item) => (
              <Text
                key={item.id}
                component={Link}
                href={item.href}
                size="sm"
                style={{
                  background: "var(--cine-layer-1)",
                  border: "1px solid var(--cine-hairline)",
                  borderRadius: 999,
                  padding: "8px 16px",
                  textDecoration: "none",
                  color: "inherit",
                }}
              >
                {item.title}
              </Text>
            ))}
          </Group>
        </Box>
      )}

      {!hasQuery && (
        <Box mt={40} mx="calc(var(--cine-gutter) * -1)">
          <MediaRail title="Trending Now" items={trendingItems} />
        </Box>
      )}

      {hasQuery && (
        <Box mt={40}>
          {isLoading ? (
            <MediaGrid items={[]} loading skeletonCount={12} />
          ) : showEmptyState ? (
            <EmptySearchState query={debouncedQuery} />
          ) : (
            groups.map((group) => (
              <Box key={group.kind} mb={56}>
                <Title
                  order={3}
                  mb="lg"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {GROUP_LABELS[group.kind]}
                  <Text component="span" c="dimmed" size="md" ml={10}>
                    {group.items.length}
                  </Text>
                </Title>
                <SearchGroup items={group.items} />
              </Box>
            ))
          )}
        </Box>
      )}
    </Box>
  );
}

function SearchGroup({ items }: { items: MediaCardItem[] }) {
  return <MediaGrid items={items} />;
}

function EmptySearchState({ query }: { query: string }) {
  return (
    <Box ta="center" py={80} maw={520} mx="auto">
      <Box
        aria-hidden
        style={{
          width: 76,
          height: 76,
          borderRadius: 999,
          margin: "0 auto 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--cine-layer-2)",
        }}
      >
        <SearchIcon size={30} color="var(--mantine-color-cineSphereDark-7)" />
      </Box>
      <Title order={3} style={{ fontFamily: "var(--font-display)" }}>
        No results for “{query}”
      </Title>
      <Text c="dimmed" mt={10} style={{ lineHeight: 1.7 }}>
        Check the spelling, try a shorter phrase, or search for an actor or
        director instead of a title.
      </Text>
      <Group justify="center" gap="sm" mt={28}>
        <Button component={Link} href="/movies" variant="default">
          Browse Movies
        </Button>
        <Button component={Link} href="/tv" variant="default">
          Browse TV Shows
        </Button>
      </Group>
    </Box>
  );
}
