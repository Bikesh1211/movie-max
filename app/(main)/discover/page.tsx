"use client";

import { useEffect, useState } from "react";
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
  Paper,
} from "@mantine/core";
import { Film, Tv, Users, Compass, Globe, Star, Building2, Library } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

const IMG_BASE = "https://image.tmdb.org/t/p";

interface Genre {
  id: number;
  name: string;
  movieCount: number;
}

interface Company {
  id: number;
  name: string;
  logoPath: string | null;
  isStudio: boolean;
  movieCount: number;
}

interface Collection {
  id: number;
  name: string;
  posterPath: string | null;
  movieCount: number;
}

interface Person {
  id: number;
  name: string;
  profilePath: string | null;
  popularity: number;
  movieCount: number;
}

interface Universe {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  bannerUrl: string | null;
  color: string | null;
  collectionCount: number;
}

const CATEGORIES = [
  { key: "genres", label: "Genres", icon: Film, color: "#6366F1", href: "/discover?tab=genres" },
  { key: "studios", label: "Studios", icon: Building2, color: "#8B5CF6", href: "/discover?tab=studios" },
  { key: "collections", label: "Franchises", icon: Library, color: "#F59E0B", href: "/discover?tab=collections" },
  { key: "universes", label: "Universes", icon: Globe, color: "#3b82f6", href: "/discover?tab=universes" },
  { key: "actors", label: "Actors", icon: Users, color: "#ef4444", href: "/discover?tab=actors" },
  { key: "directors", label: "Directors", icon: Star, color: "#10b981", href: "/discover?tab=directors" },
];

export default function DiscoverPage() {
  const [trending, setTrending] = useState<Record<string, unknown>>({});
  const [universes, setUniverses] = useState<Universe[]>([]);
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab");

  useEffect(() => {
    Promise.all([
      fetch("/api/discovery/trending?type=all").then((r) => r.json()),
      fetch("/api/discovery/universes").then((r) => r.json()),
    ])
      .then(([trendJson, uniJson]) => {
        setTrending(trendJson.data || {});
        setUniverses(uniJson.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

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
          <Compass size={18} color="white" />
        </Box>
        <Title order={2} style={{ fontFamily: "var(--font-display)" }}>
          Discover
        </Title>
      </Group>

      <Stack gap="xl">
        {loading ? (
          <Text c="dimmed">Loading...</Text>
        ) : (
          <>
            {(!activeTab || activeTab === "universes") && universes.length > 0 && (
              <Box>
                <Group gap={6} mb="sm">
                  <Globe size={18} color="#3b82f6" />
                  <Text fw={600} size="md">Universes</Text>
                </Group>
                <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="sm">
                  {universes.map((u) => (
                    <Anchor
                      key={u.id}
                      component={Link}
                      href={`/universes/${u.slug}`}
                      underline="never"
                    >
                      <Paper
                        p="md"
                        radius="lg"
                        style={{
                          background: u.color
                            ? `linear-gradient(135deg, ${u.color}22, ${u.color}11)`
                            : "var(--mantine-color-cineSphereDark-1)",
                          border: u.color
                            ? `1px solid ${u.color}44`
                            : "1px solid var(--mantine-color-default-border)",
                        }}
                      >
                        <Text fw={600} size="sm" c="white" lineClamp={1}>
                          {u.name}
                        </Text>
                        <Text size="xs" c="dimmed" mt={4}>
                          {u.collectionCount} collections
                        </Text>
                      </Paper>
                    </Anchor>
                  ))}
                </SimpleGrid>
              </Box>
            )}

            {(!activeTab || activeTab === "genres") && (trending as Record<string, unknown[]>).genres?.length > 0 && (
              <Box>
                <Group gap={6} mb="sm">
                  <Film size={18} color="#6366F1" />
                  <Text fw={600} size="md">Genres</Text>
                </Group>
                <Box style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {(trending as Record<string, Genre[]>).genres.map((g) => (
                    <Anchor
                      key={g.id}
                      component={Link}
                      href={`/genres/${g.id}`}
                      underline="never"
                    >
                      <Paper
                        px="md"
                        py={6}
                        radius="xl"
                        style={{
                          background: "rgba(99,102,241,0.1)",
                          border: "1px solid rgba(99,102,241,0.2)",
                        }}
                      >
                        <Group gap={4}>
                          <Text size="sm" fw={500} c="white">
                            {g.name}
                          </Text>
                          <Text size="xs" c="dimmed">
                            {g.movieCount}
                          </Text>
                        </Group>
                      </Paper>
                    </Anchor>
                  ))}
                </Box>
              </Box>
            )}

            {(!activeTab || activeTab === "studios") && (trending as Record<string, Company[]>).studios?.length > 0 && (
              <Box>
                <Group gap={6} mb="sm">
                  <Building2 size={18} color="#8B5CF6" />
                  <Text fw={600} size="md">Studios</Text>
                </Group>
                <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="sm">
                  {(trending as Record<string, Company[]>).studios.slice(0, 8).map((s) => (
                    <Anchor
                      key={s.id}
                      component={Link}
                      href={`/studios/${s.id}`}
                      underline="never"
                    >
                      <Paper
                        p="sm"
                        radius="lg"
                        style={{
                          background: "var(--mantine-color-cineSphereDark-1)",
                          border: "1px solid var(--mantine-color-default-border)",
                        }}
                      >
                        <Group gap="sm">
                          {s.logoPath ? (
                            <Image
                              src={`${IMG_BASE}/w92${s.logoPath}`}
                              alt={s.name}
                              w={32}
                              h={32}
                              fit="contain"
                            />
                          ) : (
                            <Building2 size={20} color="#8B5CF6" />
                          )}
                          <Box style={{ flex: 1, minWidth: 0 }}>
                            <Text size="sm" fw={500} c="white" lineClamp={1}>
                              {s.name}
                            </Text>
                            <Text size="xs" c="dimmed">{s.movieCount} movies</Text>
                          </Box>
                        </Group>
                      </Paper>
                    </Anchor>
                  ))}
                </SimpleGrid>
              </Box>
            )}

            {(!activeTab || activeTab === "collections") && (trending as Record<string, Collection[]>).collections?.length > 0 && (
              <Box>
                <Group gap={6} mb="sm">
                  <Library size={18} color="#F59E0B" />
                  <Text fw={600} size="md">Franchises & Collections</Text>
                </Group>
                <SimpleGrid cols={{ base: 2, sm: 3, md: 4, lg: 5 }} spacing="md">
                  {(trending as Record<string, Collection[]>).collections.slice(0, 10).map((c) => (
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
                          <Text size="xs" c="dimmed">{c.movieCount} movies</Text>
                        </Box>
                      </Card>
                    </Anchor>
                  ))}
                </SimpleGrid>
              </Box>
            )}

            {(!activeTab || activeTab === "actors") && (trending as Record<string, Person[]>).actors?.length > 0 && (
              <Box>
                <Group gap={6} mb="sm">
                  <Users size={18} color="#ef4444" />
                  <Text fw={600} size="md">Popular Actors</Text>
                </Group>
                <SimpleGrid cols={{ base: 3, sm: 4, md: 5, lg: 6 }} spacing="md">
                  {(trending as Record<string, Person[]>).actors.slice(0, 12).map((a) => (
                    <Anchor
                      key={a.id}
                      component={Link}
                      href={`/person/${a.id}`}
                      underline="never"
                    >
                      <Box ta="center">
                        <Image
                          src={a.profilePath ? `${IMG_BASE}/w185${a.profilePath}` : "/placeholder-poster.svg"}
                          alt={a.name}
                          w={80}
                          h={80}
                          radius={40}
                          fit="cover"
                          style={{ margin: "0 auto" }}
                        />
                        <Text size="xs" fw={500} c="white" mt={4} lineClamp={2}>
                          {a.name}
                        </Text>
                        <Text size="xs" c="dimmed">{a.movieCount} movies</Text>
                      </Box>
                    </Anchor>
                  ))}
                </SimpleGrid>
              </Box>
            )}
          </>
        )}
      </Stack>
    </Box>
  );
}
