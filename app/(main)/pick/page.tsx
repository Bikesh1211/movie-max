"use client";

import { useState } from "react";
import {
  Badge,
  Box,
  Button,
  Card,
  Group,
  Image,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { Eye, RefreshCw, Shuffle, Sparkles } from "lucide-react";
import Link from "next/link";

import { tmdbImage } from "@/lib/tmdb/client";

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
  { id: 27, label: "Horror" },
  { id: 10402, label: "Music" },
  { id: 9648, label: "Mystery" },
  { id: 10749, label: "Romance" },
  { id: 878, label: "Sci-Fi" },
  { id: 53, label: "Thriller" },
  { id: 10752, label: "War" },
];

const TYPE_OPTIONS = [
  { label: "Surprise Me", value: "any" },
  { label: "Movie", value: "movie" },
  { label: "TV Show", value: "tv" },
];

interface Recommendation {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  vote_average: number;
  year: string;
  genre_ids: number[];
  type: "movie" | "tv";
}

const genreLabels: Record<number, string> = Object.fromEntries(
  GENRES.map((g) => [g.id, g.label])
);

export default function PickPage() {
  const [type, setType] = useState("any");
  const [genre, setGenre] = useState<number | null>(null);
  const [result, setResult] = useState<Recommendation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  async function pick() {
    setLoading(true);
    setError(false);
    try {
      const params = new URLSearchParams({ type });
      if (genre) params.set("genre", String(genre));
      const res = await fetch(`/api/recommendations/random?${params}`);
      const json = await res.json();
      if (json.data) {
        setResult(json.data);
      } else {
        setError(true);
      }
    } catch {
      setError(true);
    }
    setLoading(false);
  }

  return (
    <Box maw={900} mx="auto" py="xl" px="md">
      <Box ta="center" mb="xl">
        <Title order={1} size={44} style={{ fontFamily: "var(--font-display)" }}>
          Can&apos;t Decide?
        </Title>
        <Text c="dimmed" size="lg" mt="sm">
          Let us pick the perfect movie or TV show for you
        </Text>
      </Box>

      <Paper
        p="lg"
        radius="xl"
        mb="xl"
        style={{
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <Stack gap="md">
          <Text size="sm" fw={600}>I want to watch...</Text>

          <Group gap={6}>
            {TYPE_OPTIONS.map((opt) => (
              <Box
                key={opt.value}
                component="button"
                onClick={() => setType(opt.value)}
                style={{
                  padding: "8px 20px",
                  borderRadius: 999,
                  border: "none",
                  cursor: "pointer",
                  fontSize: 14,
                  fontWeight: 600,
                  flex: 1,
                  background:
                    type === opt.value
                      ? "linear-gradient(135deg, #7c3aed, #ec4899)"
                      : "rgba(255,255,255,0.06)",
                  color: type === opt.value ? "#fff" : "rgba(255,255,255,0.55)",
                  transition: "all 0.2s ease",
                }}
              >
                {opt.label}
              </Box>
            ))}
          </Group>

          <Box style={{ overflowX: "auto", scrollbarWidth: "none" }}>
            <Group gap={6} wrap="nowrap">
              <Badge
                onClick={() => setGenre(null)}
                style={{
                  cursor: "pointer",
                  background:
                    genre === null
                      ? "linear-gradient(135deg, #7c3aed, #ec4899)"
                      : "rgba(255,255,255,0.08)",
                  color: "#fff",
                  border: "none",
                  textTransform: "none",
                }}
                size="lg"
              >
                All Genres
              </Badge>
              {GENRES.map((g) => (
                <Badge
                  key={g.id}
                  onClick={() => setGenre(g.id === genre ? null : g.id)}
                  style={{
                    cursor: "pointer",
                    background:
                      g.id === genre
                        ? "linear-gradient(135deg, #7c3aed, #ec4899)"
                        : "rgba(255,255,255,0.08)",
                    color: "#fff",
                    border: "none",
                    textTransform: "none",
                  }}
                  size="lg"
                >
                  {g.label}
                </Badge>
              ))}
            </Group>
          </Box>

          <Button
            size="xl"
            radius="xl"
            onClick={pick}
            loading={loading}
            leftSection={result ? <RefreshCw size={22} /> : <Sparkles size={22} />}
            fullWidth
            styles={{
              root: {
                background: "linear-gradient(135deg, #7c3aed, #ec4899)",
                border: "none",
                height: 56,
                fontSize: 18,
              },
            }}
          >
            {result ? "Shuffle Again" : "Pick for Me"}
          </Button>
        </Stack>
      </Paper>

      {error && (
        <Text ta="center" c="dimmed" mt="md">
          Couldn&apos;t find anything. Try changing filters.
        </Text>
      )}

      {result && !loading && (
        <Card
          radius="xl"
          padding={0}
          style={{
            overflow: "hidden",
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <SimpleGrid cols={{ base: 1, md: 2 }} spacing={0}>
            {result.poster_path ? (
              <Image
                src={tmdbImage.poster(result.poster_path, "w500") ?? ""}
                height={420}
                fit="cover"
                alt={result.title}
              />
            ) : (
              <Box
                style={{
                  height: 420,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "rgba(255,255,255,0.03)",
                }}
              >
                <Shuffle size={48} style={{ opacity: 0.2 }} />
              </Box>
            )}
            <Box p="xl" style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
              <Group gap={8} mb="xs">
                <Badge
                  size="sm"
                  variant="gradient"
                  gradient={
                    result.type === "movie"
                      ? { from: "#7c3aed", to: "#a855f7", deg: 135 }
                      : { from: "#ec4899", to: "#f472b6", deg: 135 }
                  }
                >
                  {result.type === "movie" ? "Movie" : "TV Show"}
                </Badge>
                {result.year && <Text size="sm" c="dimmed">{result.year}</Text>}
                <Badge size="sm" color="yellow" variant="filled">
                  {result.vote_average.toFixed(1)}
                </Badge>
              </Group>

              <Title order={2} size={28} style={{ fontFamily: "var(--font-display)" }} mb="sm">
                {result.title}
              </Title>

              {result.overview && (
                <Text size="sm" c="dimmed" lineClamp={5} mb="md">
                  {result.overview}
                </Text>
              )}

              {result.genre_ids.length > 0 && (
                <Group gap={4} mb="lg">
                  {result.genre_ids.map((id) => {
                    const name = genreLabels[id];
                    return name ? (
                      <Badge key={id} size="sm" variant="light" color="gray" radius="xl">
                        {name}
                      </Badge>
                    ) : null;
                  })}
                </Group>
              )}

              <Button
                component={Link}
                href={`/${result.type === "tv" ? "tv" : "movies"}/${result.id}`}
                variant="light"
                color="gray"
                radius="xl"
                rightSection={<Eye size={16} />}
                fullWidth
              >
                View Details
              </Button>
            </Box>
          </SimpleGrid>
        </Card>
      )}

      {!result && !loading && !error && (
        <Box ta="center" py="xl">
          <Shuffle size={64} style={{ opacity: 0.15 }} />
          <Text c="dimmed" mt="md">
            Pick your preferences and hit the button
          </Text>
        </Box>
      )}
    </Box>
  );
}
