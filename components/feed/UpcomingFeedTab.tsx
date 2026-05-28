"use client";

import { useEffect, useState } from "react";
import {
  Anchor,
  Box,
  Button,
  Group,
  Image,
  Loader,
  Paper,
  RingProgress,
  ScrollArea,
  Stack,
  Text,
} from "@mantine/core";
import { Calendar, Clock, Film } from "lucide-react";
import Link from "next/link";

import { tmdbImage } from "@/lib/tmdb/client";

interface UpcomingMovie {
  id: number;
  title: string;
  overview: string;
  tagline: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  runtime: number | null;
  vote_average: number;
  genres: { id: number; name: string }[];
  status: string | null;
  original_language: string;
  daysUntil: number;
}

function formatReleaseDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function CountdownBadge({ daysUntil }: { daysUntil: number }) {
  if (daysUntil === 0) {
    return (
      <Text
        size="xs"
        fw={600}
        style={{
          color: "#22c55e",
          background: "rgba(34,197,94,0.12)",
          padding: "2px 10px",
          borderRadius: 20,
        }}
      >
        Out Today
      </Text>
    );
  }

  const color = daysUntil <= 7 ? "#f59e0b" : "#7c3aed";
  const bg =
    daysUntil <= 7
      ? "rgba(245,158,11,0.12)"
      : "rgba(124,58,237,0.12)";

  return (
    <Text
      size="xs"
      fw={600}
      style={{
        color,
        background: bg,
        padding: "2px 10px",
        borderRadius: 20,
      }}
    >
      In {daysUntil}d
    </Text>
  );
}

export function UpcomingFeedTab() {
  const [movies, setMovies] = useState<UpcomingMovie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/movies/upcoming")
      .then((r) => r.json())
      .then((json) => {
        setMovies(json.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Box ta="center" py="xl">
        <Loader color="violet" size="sm" />
      </Box>
    );
  }

  if (!movies.length) {
    return (
      <Box ta="center" py="xl">
        <Film size={48} style={{ opacity: 0.3 }} />
        <Text c="dimmed" mt="md">
          No upcoming movies found
        </Text>
      </Box>
    );
  }

  return (
    <Box px="md" pb="xl">
      <Stack gap="lg">
        {movies.map((movie) => (
          <Paper
            key={movie.id}
            component={Link}
            href={`/movies/${movie.id}`}
            style={{
              display: "flex",
              overflow: "hidden",
              textDecoration: "none",
              borderRadius: 16,
              border: "1px solid var(--mantine-color-default-border)",
              background: "var(--mantine-color-cineSphereDark-1)",
              transition: "border-color 0.15s, transform 0.15s",
              cursor: "pointer",
            }}
          >
            {/* Poster */}
            <Box
              style={{
                flexShrink: 0,
                width: 130,
                position: "relative",
              }}
            >
              <Image
                src={tmdbImage.poster(movie.poster_path, "w185") ?? ""}
                alt={movie.title}
                w={130}
                h={195}
                fit="cover"
                style={{
                  display: "block",
                  background: "rgba(255,255,255,0.04)",
                }}
              />
              {movie.vote_average > 0 && (
                <Box
                  style={{
                    position: "absolute",
                    bottom: 4,
                    right: 4,
                  }}
                >
                  <RingProgress
                    size={28}
                    thickness={3}
                    sections={[
                      {
                        value: movie.vote_average * 10,
                        color: movie.vote_average >= 7 ? "#22c55e" : movie.vote_average >= 5 ? "#f59e0b" : "#ef4444",
                      },
                    ]}
                    label={
                      <Text
                        size="xs"
                        fw={700}
                        c="white"
                        ta="center"
                        style={{ lineHeight: 1, fontSize: 8 }}
                      >
                        {(movie.vote_average * 10).toFixed(0)}
                      </Text>
                    }
                  />
                </Box>
              )}
            </Box>

            {/* Details */}
            <Box
              style={{
                flex: 1,
                padding: "12px 14px",
                display: "flex",
                flexDirection: "column",
                gap: 6,
                minWidth: 0,
              }}
            >
              {/* Title row */}
              <Box>
                <Text
                  fw={700}
                  size="md"
                  c="white"
                  lineClamp={1}
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 17,
                  }}
                >
                  {movie.title}
                </Text>
                {movie.tagline && (
                  <Text size="xs" c="dimmed" lineClamp={1}>
                    {movie.tagline}
                  </Text>
                )}
              </Box>

              {/* Release date + countdown */}
              <Group gap={6} align="center" wrap="wrap">
                <Calendar size={13} color="var(--mantine-color-gray-5)" />
                <Text size="xs" c="gray.5" fw={500}>
                  {formatReleaseDate(movie.release_date)}
                </Text>
                <CountdownBadge daysUntil={movie.daysUntil} />
                {movie.status && (
                  <Text
                    size="xs"
                    c="gray.5"
                    style={{
                      padding: "2px 8px",
                      borderRadius: 20,
                      background: "rgba(255,255,255,0.06)",
                    }}
                  >
                    {movie.status}
                  </Text>
                )}
              </Group>

              {/* Runtime */}
              {movie.runtime != null && movie.runtime > 0 && (
                <Group gap={4} align="center">
                  <Clock size={12} color="var(--mantine-color-gray-5)" />
                  <Text size="xs" c="gray.5">
                    {Math.floor(movie.runtime / 60)}h {movie.runtime % 60}m
                  </Text>
                </Group>
              )}

              {/* Genre pills */}
              {movie.genres.length > 0 && (
                <ScrollArea scrollbarSize={0} offsetScrollbars={false}>
                  <Group gap={4} wrap="nowrap">
                    {movie.genres.map((g) => (
                      <Text
                        key={g.id}
                        size="xs"
                        fw={500}
                        style={{
                          padding: "2px 10px",
                          borderRadius: 20,
                          background:
                            "linear-gradient(135deg, rgba(124,58,237,0.15), rgba(236,72,153,0.15))",
                          color: "#c4b5fd",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {g.name}
                      </Text>
                    ))}
                  </Group>
                </ScrollArea>
              )}

              {/* Overview — max 2 lines */}
              {movie.overview && (
                <Text size="xs" c="dimmed" lineClamp={2} style={{ lineHeight: 1.5 }}>
                  {movie.overview}
                </Text>
              )}
            </Box>
          </Paper>
        ))}
      </Stack>

      {/* View All link */}
      <Anchor
        component={Link}
        href="/movies?tab=upcoming"
        underline="never"
        style={{ display: "block", textAlign: "center", marginTop: 20 }}
      >
        <Button
          variant="subtle"
          color="gray"
          size="sm"
          rightSection={
            <Text size="xs" c="dimmed">
              →
            </Text>
          }
        >
          View All Upcoming
        </Button>
      </Anchor>
    </Box>
  );
}
