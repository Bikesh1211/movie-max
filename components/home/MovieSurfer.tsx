"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Box,
  Card,
  Group,
  Image,
  SimpleGrid,
  Text,
  Title,
  Badge,
  Select,
  ActionIcon,
  Tooltip,
  TextInput,
} from "@mantine/core";
import { Waves, Star, Search, RotateCcw, Filter, X } from "lucide-react";
import Link from "next/link";
import { GENRES } from "@/lib/tmdb/genres";

const IMG_BASE = "https://image.tmdb.org/t/p";

interface MoviePoster {
  id: number;
  title: string;
  posterPath: string | null;
  releaseDate: string;
  voteAverage: number;
  genreIds: number[];
}

const GENRE_NAMES: Record<number, string> = Object.fromEntries(
  GENRES.map((g) => [g.id, g.name]),
);

const PAGE_SIZE = 20;

const SORT_OPTIONS = [
  { value: "popularity.desc", label: "Popularity" },
  { value: "vote_average.desc", label: "Rating" },
  { value: "primary_release_date.desc", label: "Newest" },
  { value: "primary_release_date.asc", label: "Oldest" },
];

const currentYear = new Date().getFullYear();
const YEAR_OPTIONS = [
  { value: "", label: "Any Year" },
  ...Array.from({ length: 20 }, (_, i) => ({
    value: String(currentYear - i),
    label: String(currentYear - i),
  })),
];

// ─── Daily rotation & seen tracking ───

const SEEN_LOCAL_KEY = "ms-seen";
const SORT_ROTATION = ["popularity.desc", "vote_average.desc", "primary_release_date.desc"] as const;

function getDailySeed(): number {
  return Math.floor(Date.now() / 86_400_000);
}

function dailySort(): string {
  return SORT_ROTATION[getDailySeed() % SORT_ROTATION.length];
}

function dailyStartPage(): number {
  return (getDailySeed() % 500) + 1;
}

function loadSeenLocal(): Set<number> {
  try {
    const raw = localStorage.getItem(SEEN_LOCAL_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

function saveSeenLocal(ids: Set<number>): void {
  try {
    localStorage.setItem(SEEN_LOCAL_KEY, JSON.stringify([...ids]));
  } catch {
    /* quota exceeded */
  }
}

export function MovieSurfer() {
  const [year, setYear] = useState("");
  const [genre, setGenre] = useState("");
  const [sortBy, setSortBy] = useState(dailySort());
  const [searchQuery, setSearchQuery] = useState("");
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [movies, setMovies] = useState<MoviePoster[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const sentinelRef = useRef<HTMLDivElement>(null);

  // ─── Seen-tracking state ───
  const [seenIds, setSeenIds] = useState<Set<number>>(new Set());
  const seenLoadedRef = useRef(false);

  // Load seen movies on mount (API first, localStorage fallback)
  useEffect(() => {
    fetch("/api/user/seen-movies")
      .then((r) => (r.ok ? r.json() : { data: [] }))
      .then((json) => {
        setSeenIds(new Set(json.data || []));
        seenLoadedRef.current = true;
      })
      .catch(() => {
        setSeenIds(loadSeenLocal());
        seenLoadedRef.current = true;
      });
  }, []);

  // ─── Search debounce ───
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const handleSearchChange = useCallback((val: string) => {
    setSearchQuery(val);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      setDebouncedSearch(val);
    }, 400);
  }, []);

  const clearSearch = useCallback(() => {
    setSearchQuery("");
    setDebouncedSearch("");
  }, []);

  const isSearching = debouncedSearch.trim().length > 0;

  // Determine if filters differ from daily defaults (non-search mode)
  const dailyDefaults = { sortBy: dailySort(), year: "", genre: "" };
  const filtersActive = isSearching
    ? false
    : !!year || !!genre || sortBy !== dailyDefaults.sortBy;
  const filterKey = `${isSearching ? "q:" + debouncedSearch : "browse"}-${year}-${genre}-${sortBy}`;

  // Reset to page 1 when filters or search change
  useEffect(() => {
    setMovies([]);
    setPage(1);
    setHasMore(true);
  }, [filterKey]);

  // ─── Fetch movies ───
  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const params = new URLSearchParams();

    if (isSearching) {
      params.set("query", debouncedSearch.trim());
    } else {
      params.set("category", "popular");
      if (year) params.set("year", year);
      if (genre) params.set("genre", genre);
      if (sortBy) params.set("sort_by", sortBy);
    }
    params.set("page", String(page));

    fetch(`/api/movies?${params}`)
      .then((r) => r.json())
      .then((json) => {
        if (cancelled) return;
        const all: MoviePoster[] = (json.data || []).map(
          (m: Record<string, unknown>) => ({
            id: m.id as number,
            title: m.title as string,
            posterPath: m.poster_path as string | null,
            releaseDate: m.release_date as string,
            voteAverage: m.vote_average as number,
            genreIds: (m.genre_ids || []) as number[],
          }),
        );

        // In search mode — show everything, no seen filter
        // In browse mode — exclude seen movies and persist new ones
        if (isSearching) {
          setMovies((prev) => (page === 1 ? all : [...prev, ...all]));
        } else {
          const fresh = all.filter((m) => !seenIds.has(m.id));
          setMovies((prev) => (page === 1 ? fresh : [...prev, ...fresh]));

          // Persist newly seen movie IDs
          if (all.length > 0) {
            const newIds = all.map((m) => m.id);
            setSeenIds((prev) => {
              const next = new Set(prev);
              for (const id of newIds) next.add(id);
              return next;
            });
            fetch("/api/user/seen-movies", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ movieIds: newIds }),
            }).catch(() => {
              // localStorage fallback
              const local = loadSeenLocal();
              for (const id of newIds) local.add(id);
              saveSeenLocal(local);
            });
          }
        }

        setHasMore(all.length === PAGE_SIZE);
        setLoading(false);
        setInitialLoading(false);
      })
      .catch(() => {
        setLoading(false);
        setInitialLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filterKey]);

  // ─── Infinite scroll observer ───
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          setPage((p) => p + 1);
        }
      },
      { rootMargin: "400px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, loading]);

  function resetFilters() {
    setYear("");
    setGenre("");
    setSortBy(dailySort());
  }

  return (
    <Box px="md" maw={1200} mx="auto" mt="xl">
      <Group gap="sm" mb="lg">
        <Box
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            background: "linear-gradient(135deg, #06b6d4, #0891b2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Waves size={16} color="white" />
        </Box>
        <Title order={3} style={{ fontFamily: "var(--font-display)" }}>
          Movie Surfer
        </Title>
        <Text size="sm" c="dimmed">
          {isSearching
            ? "Search results — all matches shown"
            : "Keep scrolling to discover more"}
        </Text>
      </Group>

      {/* ─── Search + Filters ─── */}
      <Box
        p="sm"
        mb="lg"
        style={{
          borderRadius: 12,
          border: "1px solid var(--mantine-color-cineSphereDark-4)",
          background: "var(--mantine-color-cineSphereDark-1)",
        }}
      >
        <Group gap="xs" wrap="wrap">
          <TextInput
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.currentTarget.value)}
            placeholder="Search movies..."
            leftSection={<Search size={14} />}
            rightSection={
              searchQuery ? (
                <Box
                  component="button"
                  onClick={clearSearch}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: 0,
                    display: "flex",
                  }}
                >
                  <X size={14} />
                </Box>
              ) : null
            }
            size="xs"
            w={200}
            styles={{ input: { background: "var(--mantine-color-cineSphereDark-1)", border: "1px solid var(--mantine-color-cineSphereDark-4)" } }}
          />

          {!isSearching && (
            <>
              <Filter size={14} style={{ flexShrink: 0 }} color="var(--mantine-color-dimmed)" />

              <Select
                value={year}
                onChange={(val) => setYear(val || "")}
                data={YEAR_OPTIONS}
                size="xs"
                w={110}
                comboboxProps={{ withinPortal: false }}
              />

              <Select
                value={genre}
                onChange={(val) => setGenre(val || "")}
                data={[
                  { value: "", label: "All Genres" },
                  ...GENRES.map((g) => ({ value: String(g.id), label: g.name })),
                ]}
                size="xs"
                w={140}
                comboboxProps={{ withinPortal: false }}
                searchable
              />

              <Select
                value={sortBy}
                onChange={(val) => setSortBy(val || dailySort())}
                data={SORT_OPTIONS}
                size="xs"
                w={120}
                comboboxProps={{ withinPortal: false }}
              />

              {filtersActive && (
                <Tooltip label="Reset filters">
                  <ActionIcon
                    variant="subtle"
                    color="gray"
                    size="sm"
                    onClick={resetFilters}
                  >
                    <RotateCcw size={14} />
                  </ActionIcon>
                </Tooltip>
              )}
            </>
          )}
        </Group>
      </Box>

      {/* ─── Movie grid ─── */}
      <SimpleGrid cols={{ base: 2, sm: 3, md: 4, lg: 5, xl: 6 }} spacing="md">
        {movies.map((m) => (
          <Card
            key={m.id}
            component={Link}
            href={`/movies/${m.id}`}
            padding={0}
            radius="lg"
            style={{ overflow: "hidden", textDecoration: "none" }}
          >
            <Card.Section>
              <Image
                src={
                  m.posterPath
                    ? `${IMG_BASE}/w342${m.posterPath}`
                    : "/placeholder-poster.svg"
                }
                alt={m.title}
                height={260}
                fit="cover"
              />
            </Card.Section>
            <Box p="xs">
              <Text fw={600} size="sm" lineClamp={1} c="white">
                {m.title}
              </Text>
              <Group gap={4} mt={2}>
                <Text size="xs" c="dimmed">
                  {m.releaseDate?.slice(0, 4) || "—"}
                </Text>
                <Text size="xs" c="dimmed">
                  ·
                </Text>
                <Star size={10} color="#f59e0b" />
                <Text size="xs" c="yellow">
                  {m.voteAverage?.toFixed(1)}
                </Text>
              </Group>
              <Group gap={4} mt={4}>
                {m.genreIds.slice(0, 2).map((id) => (
                  <Badge
                    key={id}
                    size="xs"
                    variant="light"
                    color="gray"
                    style={{ textTransform: "none" }}
                  >
                    {GENRE_NAMES[id] || ""}
                  </Badge>
                ))}
              </Group>
            </Box>
          </Card>
        ))}
      </SimpleGrid>

      <div ref={sentinelRef} style={{ height: 1 }} />

      {initialLoading && (
        <Text ta="center" c="dimmed" py="md" size="sm">
          Loading movies...
        </Text>
      )}

      {loading && !initialLoading && (
        <Text ta="center" c="dimmed" py="md" size="sm">
          Loading more movies...
        </Text>
      )}

      {!hasMore && !loading && movies.length > 0 && (
        <Text ta="center" c="dimmed" py="md" size="sm">
          {isSearching
            ? "No more results"
            : "You&apos;ve surfed through everything! Try changing filters."}
        </Text>
      )}

      {!initialLoading && movies.length === 0 && (
        <Text ta="center" c="dimmed" py="xl" size="sm">
          {isSearching ? "No movies match your search" : "No movies match your filters"}
        </Text>
      )}
    </Box>
  );
}
