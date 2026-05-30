"use client";

import { useEffect, useState } from "react";
import {
  Badge,
  Box,
  Button,
  Card,
  Group,
  Image,
  SimpleGrid,
  Text,
  Title,
} from "@mantine/core";
import { CalendarDays, ChevronRight, Shuffle } from "lucide-react";
import Link from "next/link";

import { tmdbImage } from "@/lib/tmdb/client";

const GENRE_LABELS: Record<number, string> = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Sci-Fi",
  53: "Thriller",
  10752: "War",
};

interface DailyPickItem {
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

function formatDate() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function DailyPick() {
  const [pick, setPick] = useState<DailyPickItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/recommendations/daily")
      .then((r) => r.json())
      .then((json) => {
        if (json.data) setPick(json.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Box px="md" maw={900} mx="auto" py="lg">
        <Box
          style={{
            height: 180,
            borderRadius: 16,
            background: "rgba(255,255,255,0.03)",
          }}
        />
      </Box>
    );
  }

  if (!pick) return null;

  return (
    <Box px="md" maw={900} mx="auto" py="lg">
      <Group gap={8} mb="sm">
        <CalendarDays size={18} color="#a78bfa" />
        <Text
          size="sm"
          fw={700}
          style={{ letterSpacing: 1, textTransform: "uppercase" }}
          c="violet.3"
        >
          Today&apos;s Pick
        </Text>
        <Text size="xs" c="dimmed">
          {formatDate()}
        </Text>
      </Group>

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
          {pick.poster_path && (
            <Image
              src={tmdbImage.poster(pick.poster_path, "w500") ?? ""}
              height={380}
              fit="cover"
              alt={pick.title}
            />
          )}
          <Box
            p="lg"
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
            }}
          >
            <Group gap={8} mb="xs">
              <Badge
                size="sm"
                variant="gradient"
                gradient={
                  pick.type === "movie"
                    ? { from: "#7c3aed", to: "#a855f7", deg: 135 }
                    : { from: "#ec4899", to: "#f472b6", deg: 135 }
                }
              >
                {pick.type === "movie" ? "Movie" : "TV Show"}
              </Badge>
              {pick.year && (
                <Text size="sm" c="dimmed">
                  {pick.year}
                </Text>
              )}
              <Badge size="sm" color="yellow" variant="filled">
                {pick.vote_average.toFixed(1)}
              </Badge>
            </Group>

            <Title
              order={3}
              size={24}
              style={{ fontFamily: "var(--font-display)" }}
              mb="xs"
            >
              {pick.title}
            </Title>

            {pick.overview && (
              <Text size="sm" c="dimmed" lineClamp={3} mb="md">
                {pick.overview}
              </Text>
            )}

            {pick.genre_ids.length > 0 && (
              <Group gap={4} mb="md">
                {pick.genre_ids.map((id) => {
                  const name = GENRE_LABELS[id];
                  return name ? (
                    <Badge
                      key={id}
                      size="sm"
                      radius="xl"
                      style={{
                        background: "rgba(255,255,255,0.1)",
                        color: "#e2e8f0",
                        border: "1px solid rgba(255,255,255,0.12)",
                        fontWeight: 500,
                      }}
                    >
                      {name}
                    </Badge>
                  ) : null;
                })}
              </Group>
            )}

            <Button
              component={Link}
              href={`/${pick.type === "tv" ? "tv" : "movies"}/${pick.id}`}
              variant="light"
              color="gray"
              radius="xl"
              rightSection={<ChevronRight size={16} />}
              fullWidth
            >
              View Details
            </Button>
          </Box>
        </SimpleGrid>
      </Card>
    </Box>
  );
}
