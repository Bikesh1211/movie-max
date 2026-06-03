"use client";

import { useEffect, useRef, useState } from "react";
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
} from "@mantine/core";
import { Waves, Star, RotateCcw, Filter } from "lucide-react";
import Link from "next/link";
import { useContentFilter } from "@/lib/hooks/useContentFilter";
import { RATING_LEVELS } from "@/lib/content-filter";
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

export function MovieSurfer() {
  const savedMaxRating = useContentFilter();
  const [maxRating, setMaxRating] = useState(savedMaxRating);
  const [year, setYear] = useState("");
  const [genre, setGenre] = useState("");
  const [sortBy, setSortBy] = useState("popularity.desc");

  const [movies, setMovies] = useState<MoviePoster[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const filtersActive = maxRating !== savedMaxRating || !!year || !!genre || sortBy !== "popularity.desc";
  const filterKey = `${maxRating}-${year}-${genre}-${sortBy}`;

  useEffect(() => {
    setMaxRating(savedMaxRating);
  }, [savedMaxRating]);

  useEffect(() => {
    setMovies([]);
    setPage(1);
    setHasMore(true);
  }, [filterKey]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const params = new URLSearchParams({
      category: "popular",
      page: String(page),
    });
    if (maxRating) params.set("maxRating", maxRating);
    if (year) params.set("year", year);
    if (genre) params.set("genre", genre);
    if (sortBy) params.set("sort_by", sortBy);

    fetch(`/api/movies?${params}`)
      .then((r) => r.json())
      .then((json) => {
        if (cancelled) return;
        const results: MoviePoster[] = (json.data || []).map((m: Record<string, unknown>) => ({
          id: m.id as number,
          title: m.title as string,
          posterPath: m.poster_path as string | null,
          releaseDate: m.release_date as string,
          voteAverage: m.vote_average as number,
          genreIds: (m.genre_ids || []) as number[],
        }));
        setMovies((prev) => (page === 1 ? results : [...prev, ...results]));
        setHasMore(results.length === PAGE_SIZE);
        setLoading(false);
        setInitialLoading(false);
      })
      .catch(() => { setLoading(false); setInitialLoading(false); });

    return () => { cancelled = true; };
  }, [page, filterKey, maxRating, year, genre, sortBy]);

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
    setMaxRating(savedMaxRating);
    setYear("");
    setGenre("");
    setSortBy("popularity.desc");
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
          Keep scrolling to discover more
        </Text>
      </Group>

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
          <Filter size={14} style={{ flexShrink: 0 }} color="var(--mantine-color-dimmed)" />

          <Select
            value={maxRating}
            onChange={(val) => setMaxRating(val || savedMaxRating)}
            data={RATING_LEVELS.map((r) => ({ value: r.value, label: r.label }))}
            size="xs"
            w={90}
            comboboxProps={{ withinPortal: false }}
          />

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
            data={[{ value: "", label: "All Genres" }, ...GENRES.map((g) => ({ value: String(g.id), label: g.name }))]}
            size="xs"
            w={140}
            comboboxProps={{ withinPortal: false }}
            searchable
          />

          <Select
            value={sortBy}
            onChange={(val) => setSortBy(val || "popularity.desc")}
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
        </Group>
      </Box>

      <SimpleGrid cols={{ base: 2, sm: 3, md: 4, lg: 5, xl: 6 }} spacing="md">
        {movies.map((m) => (
          <Card
            key={`${m.id}-${page}`}
            component={Link}
            href={`/movies/${m.id}`}
            padding={0}
            radius="lg"
            style={{ overflow: "hidden", textDecoration: "none" }}
          >
            <Card.Section>
              <Image
                src={m.posterPath ? `${IMG_BASE}/w342${m.posterPath}` : "/placeholder-poster.svg"}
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
                <Text size="xs" c="dimmed">{m.releaseDate?.slice(0, 4) || "—"}</Text>
                <Text size="xs" c="dimmed">·</Text>
                <Star size={10} color="#f59e0b" />
                <Text size="xs" c="yellow">{m.voteAverage?.toFixed(1)}</Text>
              </Group>
              <Group gap={4} mt={4}>
                {m.genreIds.slice(0, 2).map((id) => (
                  <Badge key={id} size="xs" variant="light" color="gray" style={{ textTransform: "none" }}>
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
          You've seen them all!
        </Text>
      )}

      {!initialLoading && movies.length === 0 && (
        <Text ta="center" c="dimmed" py="xl" size="sm">
          No movies match your filters
        </Text>
      )}
    </Box>
  );
}
