"use client";

import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Card,
  Grid,
  Group,
  Image,
  Paper,
  ScrollArea,
  Stack,
  Text,
  Title,
  Tooltip,
} from "@mantine/core";
import {
  Bookmark,
  ChevronRight,
  Heart,
  MessageCircle,
  Play,
  Share2,
  Star,
} from "lucide-react";
import Link from "next/link";

const MOCK_MOVIE = {
  id: 27205,
  title: "Inception",
  year: "2010",
  rating: 8.4,
  runtime: "2h 28m",
  certification: "PG-13",
  tagline: "Your mind is the scene of the crime.",
  overview:
    "Cobb, a skilled thief who commits corporate espionage by infiltrating the subconscious of his targets is offered a chance to regain his old life as payment for a task considered to be impossible: 'Inception', the implantation of another person's idea into a target's subconscious.",
  genres: ["Action", "Sci-Fi", "Thriller"],
  director: "Christopher Nolan",
  posterUrl: "https://picsum.photos/seed/inception-poster/300/450",
  backdropUrl: "https://picsum.photos/seed/inception/1200/600",
  cast: [
    { name: "Leonardo DiCaprio", role: "Dom Cobb", image: "https://picsum.photos/seed/leo/100/100" },
    { name: "Joseph Gordon-Levitt", role: "Arthur", image: "https://picsum.photos/seed/jgl/100/100" },
    { name: "Elliot Page", role: "Ariadne", image: "https://picsum.photos/seed/elliot/100/100" },
    { name: "Tom Hardy", role: "Eames", image: "https://picsum.photos/seed/hardy/100/100" },
    { name: "Ken Watanabe", role: "Saito", image: "https://picsum.photos/seed/watanabe/100/100" },
    { name: "Cillian Murphy", role: "Robert Fischer", image: "https://picsum.photos/seed/murphy/100/100" },
  ],
  streaming: [
    { name: "Netflix", logo: "N" },
    { name: "Prime Video", logo: "P" },
  ],
};

const MOCK_REVIEWS = [
  {
    id: 1,
    user: "cinephile42",
    avatar: "https://picsum.photos/seed/user1/50/50",
    rating: 5,
    excerpt: "A masterpiece of modern cinema. Nolan's direction is flawless...",
    likes: 234,
  },
  {
    id: 2,
    user: "filmcritic",
    avatar: "https://picsum.photos/seed/user2/50/50",
    rating: 4,
    excerpt: "Visually stunning and intellectually stimulating...",
    likes: 156,
  },
];

const MOCK_RECOMMENDATIONS = [
  { id: 1, title: "Interstellar", year: "2014", rating: 8.7, poster: "https://picsum.photos/seed/interstellar/200/300" },
  { id: 2, title: "The Prestige", year: "2006", rating: 8.5, poster: "https://picsum.photos/seed/prestige/200/300" },
  { id: 3, title: "Memento", year: "2000", rating: 8.4, poster: "https://picsum.photos/seed/memento/200/300" },
  { id: 4, title: "Tenet", year: "2020", rating: 7.3, poster: "https://picsum.photos/seed/tenet/200/300" },
];

export default function MovieDetailsPage() {
  const m = MOCK_MOVIE;

  return (
    <Box>
      {/* Hero Section */}
      <Box
        style={{
          position: "relative",
          height: "60vh",
          minHeight: 400,
          maxHeight: 600,
          overflow: "hidden",
        }}
      >
        <Image
          src={m.backdropUrl}
          alt={m.title}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
        <Box
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, var(--mantine-color-body) 0%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0.2) 100%)",
          }}
        />

        <Box
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            padding: "24px 24px 32px",
          }}
        >
          <Box maw={1280} mx="auto">
            <div style={{ display: "flex", gap: 24, alignItems: "flex-end" }}>
              <Box
                style={{
                  flexShrink: 0,
                  width: 200,
                  height: 300,
                  borderRadius: 12,
                  overflow: "hidden",
                  boxShadow: "0 8px 30px rgba(0,0,0,0.6)",
                }}
                visibleFrom="sm"
              >
                <Image
                  src={m.posterUrl}
                  alt={m.title}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </Box>

              <Box style={{ flex: 1 }}>
                <Title
                  order={1}
                  style={{ fontFamily: "var(--font-display)", fontSize: 42, lineHeight: 1.1 }}
                >
                  {m.title}
                </Title>
                <Group gap="xs" mt="xs">
                  <Text size="sm">{m.year}</Text>
                  <Text size="sm" c="dimmed">·</Text>
                  <Text size="sm">{m.certification}</Text>
                  <Text size="sm" c="dimmed">·</Text>
                  <Text size="sm">{m.runtime}</Text>
                </Group>

                <Group gap={4} mt="xs">
                  {m.genres.map((g) => (
                    <Badge
                      key={g}
                      variant="outline"
                      radius="xl"
                      size="sm"
                      color="gray"
                    >
                      {g}
                    </Badge>
                  ))}
                </Group>

                <Group mt="md" gap="md">
                  <Group gap={4}>
                    <Star size={20} fill="var(--mantine-color-yellow-5)" color="var(--mantine-color-yellow-5)" />
                    <Text fw={700} size="lg">{m.rating}</Text>
                    <Text size="sm" c="dimmed">/ 10</Text>
                  </Group>

                  <Button
                    variant="gradient"
                    gradient={{ from: "#7c3aed", to: "#ec4899", deg: 135 }}
                    radius="xl"
                    leftSection={<Bookmark size={16} />}
                  >
                    Watchlist
                  </Button>
                  <Button variant="outline" radius="xl" leftSection={<Star size={16} />}>
                    Rate
                  </Button>
                  <Button variant="subtle" radius="xl" leftSection={<Share2 size={16} />}>
                    Share
                  </Button>
                </Group>
              </Box>
            </div>
          </Box>
        </Box>
      </Box>

      {/* Content */}
      <Box maw={1280} mx="auto" px="md" py="xl">
        <Grid>
          <Grid.Col span={{ base: 12, lg: 8 }}>
            {/* Synopsis */}
            <Box mb="xl">
              <Text fw={600} size="lg" mb="sm">
                Synopsis
              </Text>
              <Text c="dimmed" style={{ lineHeight: 1.7 }}>
                {m.overview}
              </Text>
              <Text size="sm" c="cineSphereViolet" mt="xs" style={{ cursor: "pointer" }}>
                Directed by {m.director}
              </Text>
            </Box>

            {/* Streaming */}
            {m.streaming.length > 0 && (
              <Box mb="xl">
                <Text fw={600} size="lg" mb="sm">
                  Where to Watch
                </Text>
                <Group gap="sm">
                  {m.streaming.map((s) => (
                    <Paper key={s.name} p="sm" radius="md" withBorder>
                      <Group gap="xs">
                        <Box
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: 8,
                            background: "var(--mantine-color-cineSphereViolet-5)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontWeight: 700,
                            fontSize: 14,
                            color: "white",
                          }}
                        >
                          {s.logo}
                        </Box>
                        <Text size="sm">{s.name}</Text>
                      </Group>
                    </Paper>
                  ))}
                </Group>
              </Box>
            )}

            {/* Cast */}
            <Box mb="xl">
              <Group justify="space-between" mb="sm">
                <Text fw={600} size="lg">
                  Cast
                </Text>
                <Text size="sm" c="dimmed" style={{ cursor: "pointer" }}>
                  Full Cast & Crew <ChevronRight size={14} />
                </Text>
              </Group>
              <ScrollArea>
                <Group gap="md" wrap="nowrap">
                  {m.cast.map((actor) => (
                    <Box key={actor.name} ta="center" style={{ minWidth: 80 }}>
                      <Image
                        src={actor.image}
                        alt={actor.name}
                        w={72}
                        h={72}
                        radius="xl"
                        style={{ objectFit: "cover", margin: "0 auto" }}
                      />
                      <Text size="xs" fw={500} mt={4} lineClamp={1}>
                        {actor.name}
                      </Text>
                      <Text size="xs" c="dimmed" lineClamp={1}>
                        {actor.role}
                      </Text>
                    </Box>
                  ))}
                </Group>
              </ScrollArea>
            </Box>

            {/* Reviews */}
            <Box mb="xl">
              <Group justify="space-between" mb="sm">
                <Text fw={600} size="lg">
                  Reviews
                </Text>
                <Button
                  component={Link}
                  href="/create"
                  variant="subtle"
                  size="compact-sm"
                  rightSection={<ChevronRight size={14} />}
                >
                  Write a Review
                </Button>
              </Group>
              <Stack gap="sm">
                {MOCK_REVIEWS.map((r) => (
                  <Paper key={r.id} p="md" radius="lg" withBorder>
                    <Group justify="space-between" mb="xs">
                      <Group gap="xs">
                        <Image src={r.avatar} alt={r.user} w={28} h={28} radius="xl" />
                        <Text size="sm" fw={500}>
                          @{r.user}
                        </Text>
                      </Group>
                      <Text size="sm" c="yellow">
                        {"★".repeat(r.rating)}
                      </Text>
                    </Group>
                    <Text size="sm" c="dimmed" lineClamp={2}>
                      {r.excerpt}
                    </Text>
                    <Group gap={4} mt="xs">
                      <Heart size={14} />
                      <Text size="xs" c="dimmed">
                        {r.likes}
                      </Text>
                    </Group>
                  </Paper>
                ))}
              </Stack>
            </Box>
          </Grid.Col>

          {/* Sidebar — Recommendations */}
          <Grid.Col span={{ base: 12, lg: 4 }}>
            <Box style={{ position: "sticky", top: 80 }}>
              <Text fw={600} size="lg" mb="sm">
                More Like This
              </Text>
              <Grid>
                {MOCK_RECOMMENDATIONS.map((rec) => (
                  <Grid.Col key={rec.id} span={6}>
                    <Card padding={0} radius="md" style={{ overflow: "hidden" }}>
                      <Card.Section>
                        <Image
                          src={rec.poster}
                          alt={rec.title}
                          height={200}
                          fit="cover"
                        />
                      </Card.Section>
                      <Box p="xs">
                        <Text size="sm" fw={500} lineClamp={1}>
                          {rec.title}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {rec.year} · ★ {rec.rating}
                        </Text>
                      </Box>
                    </Card>
                  </Grid.Col>
                ))}
              </Grid>
            </Box>
          </Grid.Col>
        </Grid>
      </Box>
    </Box>
  );
}
