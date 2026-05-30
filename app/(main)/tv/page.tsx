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
  Title,
} from "@mantine/core";
import { Tv } from "lucide-react";
import Link from "next/link";

import { tmdbImage } from "@/lib/tmdb/client";

interface TMDBTVListItem {
  id: number;
  name: string;
  poster_path: string | null;
  first_air_date: string;
  vote_average: number;
  overview: string;
}

const TABS = [
  { label: "Trending", value: "trending" },
  { label: "Popular", value: "popular" },
  { label: "Top Rated", value: "top_rated" },
  { label: "On The Air", value: "on_the_air" },
  { label: "Airing Today", value: "airing_today" },
];

const GENRES = [
  { id: 10759, label: "Action & Adventure" },
  { id: 16, label: "Animation" },
  { id: 35, label: "Comedy" },
  { id: 80, label: "Crime" },
  { id: 99, label: "Documentary" },
  { id: 18, label: "Drama" },
  { id: 10751, label: "Family" },
  { id: 10762, label: "Kids" },
  { id: 9648, label: "Mystery" },
  { id: 10763, label: "News" },
  { id: 10764, label: "Reality" },
  { id: 10765, label: "Sci-Fi & Fantasy" },
  { id: 10766, label: "Soap" },
  { id: 10767, label: "Talk" },
  { id: 10768, label: "War & Politics" },
  { id: 37, label: "Western" },
];

function TVGrid({ shows }: { shows: TMDBTVListItem[] }) {
  if (!shows?.length) {
    return (
      <Box ta="center" py="xl">
        <Tv size={48} style={{ opacity: 0.3 }} />
        <Text c="dimmed" mt="md">No TV shows found</Text>
      </Box>
    );
  }

  return (
    <SimpleGrid cols={{ base: 2, sm: 3, md: 4, lg: 5 }} spacing="md">
      {shows.map((show) => (
        <Card
          key={show.id}
          component={Link}
          href={`/tv/${show.id}`}
          padding={0}
          radius="lg"
          style={{ overflow: "hidden", textDecoration: "none" }}
        >
          <Card.Section>
            <Image
              src={tmdbImage.poster(show.poster_path, "w342") ?? ""}
              alt={show.name}
              height={260}
              fit="cover"
            />
          </Card.Section>
          <Box p="sm">
            <Text fw={600} size="sm" lineClamp={1} c="white">
              {show.name}
            </Text>
            <Group gap={4} mt={2}>
              <Text size="xs" c="dimmed">
                {show.first_air_date?.slice(0, 4) || "—"}
              </Text>
              <Text size="xs" c="dimmed">·</Text>
              <Text size="xs" c="yellow">★ {show.vote_average?.toFixed(1)}</Text>
            </Group>
          </Box>
        </Card>
      ))}
    </SimpleGrid>
  );
}

function TVGridTab({ tab, genre }: { tab: string; genre: number | null }) {
  const [shows, setShows] = useState<TMDBTVListItem[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    let url = `/api/tv?category=${tab}`;
    if (genre) url += `&genre=${genre}`;
    fetch(url)
      .then((r) => r.json())
      .then((json) => { setShows(json.data); setLoading(false); })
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

  return <TVGrid shows={shows || []} />;
}

export default function TVShowsPage() {
  const [tab, setTab] = useState("trending");
  const [genre, setGenre] = useState<number | null>(null);

  return (
    <Box maw={1200} mx="auto" py="md" px="md">
      <Group justify="space-between" mb="lg" wrap="wrap" gap="md">
        <Title order={2} style={{ fontFamily: "var(--font-display)" }}>
          Discover TV Shows
        </Title>
      </Group>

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

      <TVGridTab tab={tab} genre={genre} />
    </Box>
  );
}
