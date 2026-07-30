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
  Anchor,
} from "@mantine/core";
import { Library } from "lucide-react";
import Link from "next/link";

const IMG_BASE = "https://image.tmdb.org/t/p";

interface MovieItem {
  id: number;
  title: string;
  posterPath: string | null;
  releaseDate: string;
  voteAverage: number;
}

interface CollectionDetail {
  id: number;
  name: string;
  posterPath: string | null;
  backdropPath: string | null;
  overview: string | null;
}

export default function CollectionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [movies, setMovies] = useState<MovieItem[]>([]);
  const [collection, setCollection] = useState<CollectionDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`/api/discovery/collections?id=${id}`).then((r) => r.json()),
      fetch("/api/discovery/collections").then((r) => r.json()),
    ])
      .then(([moviesJson, collectionsJson]) => {
        setMovies(moviesJson.data || []);
        const collections = collectionsJson.data || [];
        const c = collections.find((c: CollectionDetail) => c.id === Number(id));
        if (c) setCollection(c);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  const backdrop = collection?.backdropPath
    ? `${IMG_BASE}/w1280${collection.backdropPath}`
    : null;

  return (
    <Box>
      {backdrop && (
        <Box
          style={{
            height: 300,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <Image
            src={backdrop}
            alt=""
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <Box
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(to top, var(--mantine-color-body) 0%, rgba(0,0,0,0.4) 100%)",
            }}
          />
        </Box>
      )}

      <Box maw={1200} mx="auto" py="md" px="var(--cine-gutter)" style={backdrop ? { marginTop: -80, position: "relative", zIndex: 1 } : {}}>
        <Group gap="sm" mb="lg">
          <Box
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: "linear-gradient(135deg, #F59E0B, #D97706)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Library size={18} color="white" />
          </Box>
          <Title order={2} style={{ fontFamily: "var(--font-display)" }}>
            {collection?.name || "Collection"}
          </Title>
        </Group>

        {collection?.overview && (
          <Text size="sm" c="dimmed" mb="md" maw={600}>
            {collection.overview}
          </Text>
        )}

        <Text size="sm" c="dimmed" mb="md">
          {movies.length} movies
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
    </Box>
  );
}
