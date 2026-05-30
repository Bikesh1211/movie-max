"use client";

import { useEffect, useState } from "react";
import {
  Box,
  Card,
  Group,
  Image,
  SegmentedControl,
  SimpleGrid,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { Film, Search } from "lucide-react";
import Link from "next/link";

import { tmdbImage } from "@/lib/tmdb/client";
import type { TMDBMovieListItem } from "@/lib/tmdb/types";

const TABS = [
  { label: "Trending", value: "trending" },
  { label: "Popular", value: "popular" },
  { label: "Now Playing", value: "now_playing" },
  { label: "Top Rated", value: "top_rated" },
  { label: "Upcoming", value: "upcoming" },
];

const GENRES = [
  { id: 28, label: "Action" },
  { id: 12, label: "Adventure" },
  { id: 16, label: "Animation" },
  { id: 35, label: "Comedy" },
  { id: 80, label: "Crime" },
  { id: 99, label: "Documentary" },
  { id: 18, label: "Drama" },
  { id: 10751, label: "Family" },
  { id: 14, label: "Fantasy" },
  { id: 36, label: "History" },
  { id: 27, label: "Horror" },
  { id: 10402, label: "Music" },
  { id: 9648, label: "Mystery" },
  { id: 10749, label: "Romance" },
  { id: 878, label: "Sci-Fi" },
  { id: 10770, label: "TV Movie" },
  { id: 53, label: "Thriller" },
  { id: 10752, label: "War" },
  { id: 37, label: "Western" },
];

function MovieGrid({ movies }: { movies: TMDBMovieListItem[] }) {
  if (!movies?.length) {
    return (
      <Box ta="center" py="xl">
        <Film size={48} style={{ opacity: 0.3 }} />
        <Text c="dimmed" mt="md">No movies found</Text>
      </Box>
    );
  }

  return (
    <SimpleGrid cols={{ base: 2, sm: 3, md: 4, lg: 5 }} spacing="md">
      {movies.map((movie) => (
        <Card
          key={movie.id}
          component={Link}
          href={`/movies/${movie.id}`}
          padding={0}
          radius="lg"
          style={{ overflow: "hidden", textDecoration: "none" }}
        >
          <Card.Section>
            <Image
              src={tmdbImage.poster(movie.poster_path, "w342") ?? ""}
              alt={movie.title}
              height={260}
              fit="cover"
            />
          </Card.Section>
          <Box p="sm">
            <Text fw={600} size="sm" lineClamp={1} c="white">
              {movie.title}
            </Text>
            <Group gap={4} mt={2}>
              <Text size="xs" c="dimmed">
                {movie.release_date?.slice(0, 4) || "—"}
              </Text>
              <Text size="xs" c="dimmed">·</Text>
              <Text size="xs" c="yellow">★ {movie.vote_average?.toFixed(1)}</Text>
            </Group>
          </Box>
        </Card>
      ))}
    </SimpleGrid>
  );
}

export default function MoviesPage() {
  const [tab, setTab] = useState("trending");
  const [genre, setGenre] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState<TMDBMovieListItem[] | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get("tab");
    if (tabParam && TABS.some((t) => t.value === tabParam)) {
      setTab(tabParam);
    }
  }, []);

  return (
    <Box maw={1200} mx="auto" py="md" px="md">
      <Group justify="space-between" mb="lg" wrap="wrap" gap="md">
        <Title order={2} style={{ fontFamily: "var(--font-display)" }}>
          Discover Movies
        </Title>
        <TextInput
          placeholder="Search movies..."
          leftSection={<Search size={16} />}
          value={searchQuery}
          onChange={async (e) => {
            const q = e.currentTarget.value;
            setSearchQuery(q);
            if (!q) { setResults(null); return; }
            setLoading(true);
            const res = await fetch(`/api/movies?query=${encodeURIComponent(q)}`);
            const json = await res.json();
            setResults(json.data);
            setLoading(false);
          }}
          radius="xl"
          maw={320}
          styles={{
            input: {
              background: "var(--mantine-color-cineSphereDark-1)",
              border: "1px solid var(--mantine-color-cineSphereDark-4)",
            },
          }}
        />
      </Group>

      {results !== null ? (
        <Box>
          <Text size="sm" c="dimmed" mb="md">
            Results for &ldquo;{searchQuery}&rdquo;
          </Text>
          {loading ? <Text c="dimmed">Searching...</Text> : <MovieGrid movies={results} />}
        </Box>
      ) : (
        <>
          <Box
            style={{
              overflowX: "auto",
              marginBottom: 12,
              scrollbarWidth: "none",
            }}
          >
            <SegmentedControl
              value={tab}
              onChange={(v) => { setTab(v); setGenre(null); }}
              data={TABS}
              radius="xl"
              size="sm"
              color="cineSphereViolet"
              styles={{
                root: {
                  background: "var(--mantine-color-cineSphereDark-1)",
                  border: "1px solid var(--mantine-color-cineSphereDark-4)",
                  minWidth: 500,
                },
              }}
            />
          </Box>

          {/* Genre pills */}
          <Box
            style={{
              display: "flex",
              gap: 6,
              overflowX: "auto",
              paddingBottom: 6,
              marginBottom: 20,
              scrollbarWidth: "none",
            }}
          >
            {GENRES.map((g) => (
              <Box
                key={g.id}
                component="button"
                onClick={() => setGenre(genre === g.id ? null : g.id)}
                style={{
                  padding: "5px 14px",
                  borderRadius: 20,
                  border: "none",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  fontSize: 12,
                  fontWeight: 600,
                  flexShrink: 0,
                  background:
                    genre === g.id
                      ? "linear-gradient(135deg, #7c3aed, #ec4899)"
                      : "rgba(255,255,255,0.06)",
                  color: genre === g.id ? "#fff" : "rgba(255,255,255,0.55)",
                  transition: "all 0.2s ease",
                }}
              >
                {g.label}
              </Box>
            ))}
          </Box>

          <MovieGridTab tab={tab} genre={genre} />
        </>
      )}
    </Box>
  );
}

function MovieGridTab({ tab, genre }: { tab: string; genre: number | null }) {
  const [movies, setMovies] = useState<TMDBMovieListItem[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    let url = `/api/movies?category=${tab}`;
    if (genre) url += `&genre=${genre}`;
    fetch(url)
      .then((r) => r.json())
      .then((json) => { setMovies(json.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [tab, genre]);

  if (loading) {
    return (
      <SimpleGrid cols={{ base: 2, sm: 3, md: 4, lg: 5 }} spacing="md">
        {Array.from({ length: 10 }).map((_, i) => (
          <Box key={i}>
            <Box style={{ height: 260, borderRadius: 12, background: "var(--mantine-color-cineSphereDark-2)" }} />
            <Box mt="sm">
              <Box style={{ height: 14, width: "70%", borderRadius: 4, background: "var(--mantine-color-cineSphereDark-2)" }} />
              <Box style={{ height: 12, width: "40%", borderRadius: 4, background: "var(--mantine-color-cineSphereDark-2)", marginTop: 4 }} />
            </Box>
          </Box>
        ))}
      </SimpleGrid>
    );
  }

  return <MovieGrid movies={movies || []} />;
}
