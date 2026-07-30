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
import { Globe } from "lucide-react";
import Link from "next/link";

const IMG_BASE = "https://image.tmdb.org/t/p";

interface CollectionItem {
  id: number;
  name: string;
  posterPath: string | null;
  movieCount: number;
}

interface UniverseDetail {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  bannerUrl: string | null;
  color: string | null;
  collections: CollectionItem[];
}

export default function UniverseDetailPage() {
  const { id: slug } = useParams<{ id: string }>();
  const [universe, setUniverse] = useState<UniverseDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/discovery/universes?slug=${slug}`)
      .then((r) => r.json())
      .then((json) => {
        setUniverse(json.data || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <Box maw={1200} mx="auto" py="md" px="var(--cine-gutter)">
        <Text c="dimmed">Loading...</Text>
      </Box>
    );
  }

  if (!universe) {
    return (
      <Box maw={1200} mx="auto" py="md" px="var(--cine-gutter)">
        <Text c="dimmed">Universe not found</Text>
      </Box>
    );
  }

  const banner = universe.bannerUrl;
  const color = universe.color || "#6366F1";

  return (
    <Box>
      {banner && (
        <Box style={{ height: 250, position: "relative", overflow: "hidden" }}>
          <Image
            src={banner}
            alt=""
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <Box
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(to top, var(--mantine-color-body) 0%, ${color}44 100%)`,
            }}
          />
        </Box>
      )}

      <Box maw={1200} mx="auto" py="md" px="var(--cine-gutter)" style={banner ? { marginTop: -80, position: "relative", zIndex: 1 } : {}}>
        <Group gap="sm" mb="lg">
          <Box
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: `linear-gradient(135deg, ${color}, ${color}88)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Globe size={20} color="white" />
          </Box>
          <Title order={2} style={{ fontFamily: "var(--font-display)" }}>
            {universe.name}
          </Title>
        </Group>

        {universe.description && (
          <Text size="sm" c="dimmed" mb="lg" maw={600}>
            {universe.description}
          </Text>
        )}

        <Text fw={600} size="md" mb="sm">
          Collections & Franchises
        </Text>

        {universe.collections.length === 0 ? (
          <Text size="sm" c="dimmed">No collections mapped yet.</Text>
        ) : (
          <SimpleGrid cols={{ base: 2, sm: 3, md: 4, lg: 5 }} spacing="md">
            {universe.collections.map((c) => (
              <Anchor
                key={c.id}
                component={Link}
                href={`/collections/${c.id}`}
                underline="never"
              >
                <Card
                  padding={0}
                  radius="lg"
                  style={{ overflow: "hidden", background: "var(--mantine-color-cineSphereDark-1)" }}
                >
                  <Card.Section>
                    <Image
                      src={c.posterPath ? `${IMG_BASE}/w342${c.posterPath}` : "/placeholder-poster.svg"}
                      alt={c.name}
                      height={180}
                      fit="cover"
                    />
                  </Card.Section>
                  <Box p="sm">
                <Text fw={600} size="sm" c="white" lineClamp={1}>
                  {c.name}
                </Text>
                <Text size="xs" c="dimmed">{c.movieCount} movie{c.movieCount === 1 ? "" : "s"}</Text>
                  </Box>
                </Card>
              </Anchor>
            ))}
          </SimpleGrid>
        )}
      </Box>
    </Box>
  );
}
