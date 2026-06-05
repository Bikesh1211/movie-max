"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Box,
  Card,
  Group,
  Image,
  SimpleGrid,
  Text,
  Title,
  Badge,
  Stack,
  Anchor,
} from "@mantine/core";
import { Film } from "lucide-react";
import Link from "next/link";

const IMG_BASE = "https://image.tmdb.org/t/p";

interface MovieItem {
  id: number;
  title: string;
  posterPath: string | null;
  releaseDate: string;
  voteAverage: number;
}

export default function GenreDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [movies, setMovies] = useState<MovieItem[]>([]);
  const [genreName, setGenreName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/discovery/genres?id=${id}&limit=50`)
      .then((r) => r.json())
      .then((json) => {
        setMovies(json.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
    fetch("/api/discovery/genres")
      .then((r) => r.json())
      .then((json) => {
        const genres = json.data || [];
        const g = genres.find((g: { id: number }) => g.id === Number(id));
        if (g) setGenreName(g.name);
      });
  }, [id]);

  return (
    <Box maw={1200} mx="auto" py="md" px="md">
      <Group gap="sm" mb="lg">
        <Box
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Film size={18} color="white" />
        </Box>
        <Title order={2} style={{ fontFamily: "var(--font-display)" }}>
          {genreName || "Genre"}
        </Title>
      </Group>

      <Text size="sm" c="dimmed" mb="md">
        {movies.length} movies in this genre
      </Text>

      {loading ? (
        <Text c="dimmed">Loading...</Text>
      ) : (
        <SimpleGrid cols={{ base: 2, sm: 3, md: 4, lg: 5 }} spacing="md">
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
                  src={m.posterPath ? `${IMG_BASE}/w342${m.posterPath}` : "/placeholder-poster.svg"}
                  alt={m.title}
                  height={260}
                  fit="cover"
                />
              </Card.Section>
              <Box p="sm">
                <Text fw={600} size="sm" lineClamp={1} c="white">
                  {m.title}
                </Text>
                <Group gap={4} mt={2}>
                  <Text size="xs" c="dimmed">{m.releaseDate?.slice(0, 4) || "—"}</Text>
                  <Text size="xs" c="dimmed">·</Text>
                  <Text size="xs" c="yellow">★ {m.voteAverage?.toFixed(1)}</Text>
                </Group>
              </Box>
            </Card>
          ))}
        </SimpleGrid>
      )}
    </Box>
  );
}
