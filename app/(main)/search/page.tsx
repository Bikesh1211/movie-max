"use client";

import { useEffect, useState } from "react";
import {
  Box,
  Card,
  Grid,
  Group,
  Image,
  Paper,
  SegmentedControl,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { Clock, Search as SearchIcon, TrendingUp } from "lucide-react";
import Link from "next/link";

import { tmdbImage } from "@/lib/tmdb/client";
import type { TMDBMovieListItem } from "@/lib/tmdb/types";

const SEARCH_TABS = [
  { label: "Movies", value: "movies" },
  { label: "People", value: "people" },
  { label: "Reviews", value: "reviews" },
  { label: "Trailers", value: "reels" },
];

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("movies");
  const [results, setResults] = useState<TMDBMovieListItem[] | null>(null);
  const [trending, setTrending] = useState<TMDBMovieListItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/movies?category=trending")
      .then((r) => r.json())
      .then((json) => setTrending(json.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!query || tab !== "movies") {
      if (!query) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setResults(null);
      }
      return;
    }
    setLoading(true);
    fetch(`/api/movies?query=${encodeURIComponent(query)}`)
      .then((r) => r.json())
      .then((json) => { setResults(json.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [query, tab]);

  return (
    <Box maw={720} mx="auto" py="md" px="md">
      <TextInput
        placeholder="Search movies, people, reviews..."
        leftSection={<SearchIcon size={18} />}
        size="lg"
        radius="xl"
        value={query}
        onChange={(e) => { setQuery(e.currentTarget.value); setResults(null); }}
        autoFocus
        styles={{
          input: {
            background: "var(--mantine-color-cineSphereDark-1)",
            border: "1px solid var(--mantine-color-cineSphereDark-4)",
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
          <Box mt="lg" mb="md">
            <SegmentedControl
              value={tab}
              onChange={setTab}
              data={SEARCH_TABS}
              radius="xl"
              size="sm"
              color="cineSphereViolet"
              fullWidth
              styles={{
                root: {
                  background: "var(--mantine-color-cineSphereDark-1)",
                  border: "1px solid var(--mantine-color-cineSphereDark-4)",
                },
              }}
            />
          </Box>

          {loading ? (
            <Box ta="center" py="xl">
              <Text c="dimmed">Searching...</Text>
            </Box>
          ) : tab === "movies" && results ? (
            <Grid>
              {(results || []).map((movie) => (
                <Grid.Col key={movie.id} span={{ base: 6, sm: 4 }}>
                  <Card padding={0} radius="lg" style={{ overflow: "hidden" }} component={Link} href={`/movies/${movie.id}`}>
                    <Card.Section>
                      <Image
                        src={tmdbImage.poster(movie.poster_path, "w342") ?? ""}
                        alt={movie.title}
                        height={200}
                        fit="cover"
                      />
                    </Card.Section>
                    <Box p="xs">
                      <Text size="sm" fw={500} lineClamp={1}>{movie.title}</Text>
                      <Text size="xs" c="dimmed">{movie.release_date?.slice(0, 4)} · ★ {movie.vote_average?.toFixed(1)}</Text>
                    </Box>
                  </Card>
                </Grid.Col>
              ))}
              {results?.length === 0 && (
                <Grid.Col span={12}>
                  <Box ta="center" py="xl">
                    <SearchIcon size={48} style={{ opacity: 0.3 }} />
                    <Text c="dimmed" mt="md">No movies found for &ldquo;{query}&rdquo;</Text>
                  </Box>
                </Grid.Col>
              )}
            </Grid>
          ) : (
            <Box ta="center" py="xl">
              <SearchIcon size={48} style={{ opacity: 0.3 }} />
              <Text c="dimmed" mt="md">
                {tab === "people" && "Search for users by username or display name."}
                {tab === "reviews" && "Browse reviews by movie or user."}
                {tab === "reels" && "Trailer search coming soon."}
              </Text>
            </Box>
          )}
        </>
      )}
    </Box>
  );
}
