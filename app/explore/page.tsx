"use client";

import {
  Box,
  Card,
  Grid,
  Group,
  Image,
  Paper,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { Compass, TrendingUp, Flame, Film } from "lucide-react";

const MOCK_TRENDING_MOVIES = [
  { id: 1, title: "Dune: Part Three", year: "2027", rating: 8.9, poster: "https://picsum.photos/seed/dune3/200/300" },
  { id: 2, title: "The Batman II", year: "2027", rating: 8.7, poster: "https://picsum.photos/seed/batman2/200/300" },
  { id: 3, title: "Oppenheimer", year: "2023", rating: 8.4, poster: "https://picsum.photos/seed/oppenheimer/200/300" },
  { id: 4, title: "Inception", year: "2010", rating: 8.8, poster: "https://picsum.photos/seed/inception/200/300" },
  { id: 5, title: "Parasite", year: "2019", rating: 8.5, poster: "https://picsum.photos/seed/parasite/200/300" },
  { id: 6, title: "Everything Everywhere", year: "2022", rating: 8.1, poster: "https://picsum.photos/seed/eeaao/200/300" },
];

export default function ExplorePage() {
  return (
    <Box maw={960} mx="auto" py="md" px="md">
      <Title order={2} mb="lg" style={{ fontFamily: "var(--font-display)" }}>
        Explore
      </Title>

      <Group mb="xl" gap="md">
        {[
          { label: "Trending", icon: Flame, color: "red" },
          { label: "Top Rated", icon: TrendingUp, color: "cineSphereViolet" },
          { label: "Now Playing", icon: Film, color: "blue" },
          { label: "Upcoming", icon: Compass, color: "green" },
        ].map((cat) => (
          <Paper
            key={cat.label}
            px="md"
            py="sm"
            radius="xl"
            withBorder
            style={{ cursor: "pointer" }}
          >
            <Group gap="xs">
              <cat.icon size={18} />
              <Text size="sm" fw={500}>
                {cat.label}
              </Text>
            </Group>
          </Paper>
        ))}
      </Group>

      <Text fw={600} size="lg" mb="md">
        Trending Now
      </Text>
      <Grid>
        {MOCK_TRENDING_MOVIES.map((movie) => (
          <Grid.Col key={movie.id} span={{ base: 6, sm: 4, md: 3 }}>
            <Card padding={0} radius="lg" style={{ overflow: "hidden" }}>
              <Card.Section>
                <Image
                  src={movie.poster}
                  alt={movie.title}
                  height={280}
                  fit="cover"
                />
              </Card.Section>
              <Box p="sm">
                <Text fw={600} size="sm" lineClamp={1}>
                  {movie.title}
                </Text>
                <Group gap={4} mt={2}>
                  <Text size="xs" c="dimmed">
                    {movie.year}
                  </Text>
                  <Text size="xs" c="dimmed">·</Text>
                  <Text size="xs" c="yellow">
                    ★ {movie.rating}
                  </Text>
                </Group>
              </Box>
            </Card>
          </Grid.Col>
        ))}
      </Grid>
    </Box>
  );
}
