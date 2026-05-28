"use client";

import { useEffect, useState } from "react";
import { Box, Card, Grid, Group, Image, Paper, Text, Title } from "@mantine/core";
import { Compass, TrendingUp, Flame, Film } from "lucide-react";
import Link from "next/link";

import { tmdbImage } from "@/lib/tmdb/client";
import type { TMDBMovieListItem } from "@/lib/tmdb/types";

const CATEGORIES = [
  { label: "Trending", icon: Flame, key: "trending" },
  { label: "Popular", icon: TrendingUp, key: "popular" },
  { label: "Now Playing", icon: Film, key: "now_playing" },
  { label: "Upcoming", icon: Compass, key: "upcoming" },
];

export default function ExplorePage() {
  const [activeCategory, setActiveCategory] = useState("trending");
  const [movies, setMovies] = useState<TMDBMovieListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/movies?category=${activeCategory}`)
      .then((r) => r.json())
      .then((json) => { setMovies(json.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [activeCategory]);

  return (
    <Box maw={960} mx="auto" py="md" px="md">
      <Title order={2} mb="lg" style={{ fontFamily: "var(--font-display)" }}>
        Explore
      </Title>

      <Group mb="xl" gap="md">
        {CATEGORIES.map((cat) => (
          <Paper
            key={cat.key}
            px="md"
            py="sm"
            radius="xl"
            withBorder
            style={{
              cursor: "pointer",
              ...(activeCategory === cat.key
                ? { background: "var(--mantine-color-cineSphereViolet-5)", borderColor: "var(--mantine-color-cineSphereViolet-5)" }
                : {}),
            }}
            onClick={() => setActiveCategory(cat.key)}
          >
            <Group gap="xs">
              <Text size="sm" fw={500}>{cat.label}</Text>
            </Group>
          </Paper>
        ))}
      </Group>

      <Text fw={600} size="lg" mb="md">
        {CATEGORIES.find((c) => c.key === activeCategory)?.label || "Movies"}
      </Text>

      {loading ? (
        <Grid>
          {Array.from({ length: 8 }).map((_, i) => (
            <Grid.Col key={i} span={{ base: 6, sm: 4, md: 3 }}>
              <Box style={{ height: 280, borderRadius: 12, background: "var(--mantine-color-cineSphereDark-2)" }} />
            </Grid.Col>
          ))}
        </Grid>
      ) : (
        <Grid>
          {(movies || []).slice(0, 12).map((movie) => (
            <Grid.Col key={movie.id} span={{ base: 6, sm: 4, md: 3 }}>
              <Card padding={0} radius="lg" style={{ overflow: "hidden" }} component={Link} href={`/movies/${movie.id}`}>
                <Card.Section>
                  <Image
                    src={tmdbImage.poster(movie.poster_path, "w342") ?? ""}
                    alt={movie.title}
                    height={280}
                    fit="cover"
                  />
                </Card.Section>
                <Box p="sm">
                  <Text fw={600} size="sm" lineClamp={1}>{movie.title}</Text>
                  <Group gap={4} mt={2}>
                    <Text size="xs" c="dimmed">{movie.release_date?.slice(0, 4) || "—"}</Text>
                    <Text size="xs" c="dimmed">·</Text>
                    <Text size="xs" c="yellow">★ {movie.vote_average?.toFixed(1)}</Text>
                  </Group>
                </Box>
              </Card>
            </Grid.Col>
          ))}
        </Grid>
      )}
    </Box>
  );
}
