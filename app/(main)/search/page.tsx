"use client";

import { useEffect, useState } from "react";
import {
  Avatar,
  Box,
  Card,
  Grid,
  Group,
  Image,
  Paper,
  SegmentedControl,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { Clock, Search as SearchIcon, TrendingUp, User, Film, Tv } from "lucide-react";
import Link from "next/link";

import { tmdbImage } from "@/lib/tmdb/client";
import type { TMDBMultiSearchResult, TMDBMovieListItem, TMDBTVListItem, TMDBSearchPersonResult } from "@/lib/tmdb/types";

const SEARCH_TABS = [
  { label: "All", value: "all" },
  { label: "Movies", value: "movie" },
  { label: "TV Shows", value: "tv" },
  { label: "People", value: "person" },
];

type ResultItem = TMDBMultiSearchResult;

function isMovie(item: ResultItem): item is TMDBMovieListItem & { media_type: "movie" } {
  return item.media_type === "movie";
}

function isTV(item: ResultItem): item is TMDBTVListItem & { media_type: "tv" } {
  return item.media_type === "tv";
}

function isPerson(item: ResultItem): item is TMDBSearchPersonResult & { media_type: "person" } {
  return item.media_type === "person";
}

function ResultCard({ item }: { item: ResultItem }) {
  if (isMovie(item)) {
    return (
      <Card padding={0} radius="lg" style={{ overflow: "hidden" }} component={Link} href={`/movies/${item.id}`}>
        <Card.Section>
          <Image
            src={tmdbImage.poster(item.poster_path, "w342") ?? ""}
            alt={item.title}
            height={200}
            fit="cover"
            fallbackSrc="https://placehold.co/200x300?text=No+Poster"
          />
        </Card.Section>
        <Box p="xs">
          <Group gap={4} mb={2}>
            <Film size={12} />
            <Text size="xs" c="dimmed">Movie</Text>
          </Group>
          <Text size="sm" fw={500} lineClamp={1}>{item.title}</Text>
          <Text size="xs" c="dimmed">{item.release_date?.slice(0, 4)} · ★ {item.vote_average?.toFixed(1)}</Text>
        </Box>
      </Card>
    );
  }

  if (isTV(item)) {
    return (
      <Card padding={0} radius="lg" style={{ overflow: "hidden" }} component={Link} href={`/tv/${item.id}`}>
        <Card.Section>
          <Image
            src={tmdbImage.poster(item.poster_path, "w342") ?? ""}
            alt={item.name}
            height={200}
            fit="cover"
            fallbackSrc="https://placehold.co/200x300?text=No+Poster"
          />
        </Card.Section>
        <Box p="xs">
          <Group gap={4} mb={2}>
            <Tv size={12} />
            <Text size="xs" c="dimmed">TV</Text>
          </Group>
          <Text size="sm" fw={500} lineClamp={1}>{item.name}</Text>
          <Text size="xs" c="dimmed">{item.first_air_date?.slice(0, 4)} · ★ {item.vote_average?.toFixed(1)}</Text>
        </Box>
      </Card>
    );
  }

  if (isPerson(item)) {
    return (
      <Paper
        p="sm"
        radius="lg"
        withBorder
        component={Link}
        href={`/person/${item.id}`}
        style={{ textDecoration: "none" }}
      >
        <Group>
          <Avatar
            src={tmdbImage.profile(item.profile_path, "w185")}
            alt={item.name}
            radius="xl"
            size="lg"
          >
            <User size={24} />
          </Avatar>
          <Box style={{ flex: 1 }}>
            <Text size="sm" fw={500}>{item.name}</Text>
            <Text size="xs" c="dimmed">{item.known_for_department}</Text>
            <Text size="xs" c="dimmed" lineClamp={1}>
              Known for: {item.known_for?.map((k) => "title" in k ? k.title : "name" in k ? k.name : "").filter(Boolean).join(", ")}
            </Text>
          </Box>
        </Group>
      </Paper>
    );
  }

  return null;
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("all");
  const [results, setResults] = useState<ResultItem[] | null>(null);
  const [trending, setTrending] = useState<TMDBMovieListItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/movies?category=trending")
      .then((r) => r.json())
      .then((json) => setTrending(json.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!query) {
      setResults(null);
      return;
    }
    setLoading(true);
    fetch(`/api/search?query=${encodeURIComponent(query)}&type=${tab}`)
      .then((r) => r.json())
      .then((json) => {
        setResults(json.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [query, tab]);

  return (
    <Box maw={720} mx="auto" py="md" px="md">
      <TextInput
        placeholder="Search movies, TV shows, people..."
        leftSection={<SearchIcon size={18} />}
        size="lg"
        radius="xl"
        value={query}
        onChange={(e) => { setQuery(e.currentTarget.value); setResults(null); }}
        autoFocus
        styles={{
          input: {
            background: "var(--mantine-color-cineDark-5)",
            border: "1px solid var(--mantine-color-cineDark-3)",
          },
        }}
      />

      {!query && (
        <Box mt="xl">
          <Group mb="md">
            <Clock size={18} />
            <Title order={5}>Recent Searches</Title>
          </Group>
          {["Inception", "Dune", "Oppenheimer"].map((item) => (
            <Text
              key={item}
              size="sm"
              c="dimmed"
              style={{ cursor: "pointer", padding: "6px 0" }}
              onClick={() => setQuery(item)}
            >
              {item}
            </Text>
          ))}

          <Group mt="xl" mb="md">
            <TrendingUp size={18} />
            <Title order={5}>Trending</Title>
          </Group>
          <Grid>
            {(trending || []).slice(0, 6).map((item) => (
              <Grid.Col key={item.id} span={{ base: 12, sm: 6 }}>
                <Paper
                  p="sm"
                  radius="md"
                  withBorder
                  component={Link}
                  href={`/movies/${item.id}`}
                  style={{ textDecoration: "none" }}
                >
                  <Group>
                    <Image
                      src={tmdbImage.poster(item.poster_path, "w92") ?? ""}
                      alt={item.title}
                      w={40}
                      h={60}
                      radius="sm"
                      fit="cover"
                    />
                    <div>
                      <Text fw={500} size="sm">{item.title}</Text>
                      <Text size="xs" c="dimmed">
                        {item.release_date?.slice(0, 4) || "—"} · ★ {item.vote_average?.toFixed(1)}
                      </Text>
                    </div>
                  </Group>
                </Paper>
              </Grid.Col>
            ))}
          </Grid>
        </Box>
      )}

      {query && (
        <>
          <Box mt="lg" mb="md" style={{ overflowX: "auto" }}>
            <SegmentedControl
              value={tab}
              onChange={setTab}
              data={SEARCH_TABS}
              radius="xl"
              size="sm"
              color="cineAmber"
              styles={{
                root: {
                  background: "var(--mantine-color-cineDark-5)",
                  border: "1px solid var(--mantine-color-cineDark-3)",
                },
              }}
            />
          </Box>

          {loading ? (
            <Box ta="center" py="xl">
              <Text c="dimmed">Searching...</Text>
            </Box>
          ) : results && results.length > 0 ? (
            tab === "all" ? (
              <Box>
                {(["movie", "tv", "person"] as const).map((mediaType) => {
                  const filtered = results.filter((r) => r.media_type === mediaType);
                  if (filtered.length === 0) return null;
                  const label = mediaType === "movie" ? "Movies" : mediaType === "tv" ? "TV Shows" : "People";
                  return (
                    <Box key={mediaType} mb="xl">
                      <Group mb="sm">
                        {mediaType === "movie" ? <Film size={16} /> : mediaType === "tv" ? <Tv size={16} /> : <User size={16} />}
                        <Title order={5}>{label}</Title>
                      </Group>
                      <Grid>
                        {filtered.slice(0, 6).map((item) => (
                          <Grid.Col key={`${item.media_type}-${item.id}`} span={{ base: 6, sm: 4 }}>
                            <ResultCard item={item} />
                          </Grid.Col>
                        ))}
                      </Grid>
                    </Box>
                  );
                })}
              </Box>
            ) : (
              <Grid>
                {(results || []).map((item) => (
                  <Grid.Col key={`${item.media_type}-${item.id}`} span={{ base: 6, sm: 4 }}>
                    <ResultCard item={item} />
                  </Grid.Col>
                ))}
              </Grid>
            )
          ) : results && results.length === 0 ? (
            <Box ta="center" py="xl">
              <SearchIcon size={48} style={{ opacity: 0.3 }} />
              <Text c="dimmed" mt="md">No results found for &ldquo;{query}&rdquo;</Text>
            </Box>
          ) : null}
        </>
      )}
    </Box>
  );
}
