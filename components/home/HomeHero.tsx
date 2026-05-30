"use client";

import { useState, useEffect, useRef } from "react";
import {
  Box,
  Text,
  Group,
  Badge,
  Button,
  Image,
  Paper,
  Anchor,
} from "@mantine/core";
import {
  ChevronRight,
  Star,
  TrendingUp,
  Trophy,
  Sparkles,
} from "lucide-react";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { tmdbImage } from "@/lib/tmdb/client";
import { GENRES } from "@/lib/tmdb/genres";
import type { TMDBMovieListItem } from "@/lib/tmdb/types";

interface UserXPData {
  totalXp: number;
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progress: number;
  moviesWatched: number;
  reviewsCount: number;
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  if (hour < 21) return "Good evening";
  return "Good night";
}

function formatDate() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function genreNames(ids: number[]): string {
  return ids
    .map((id) => GENRES.find((g) => g.id === id)?.name)
    .filter(Boolean)
    .slice(0, 3)
    .join(" · ");
}

export function HomeHero() {
  const { user, isSignedIn } = useUser();
  const displayName =
    isSignedIn && user ? user.firstName || user.username || "there" : "there";
  const [movies, setMovies] = useState<TMDBMovieListItem[]>([]);
  const [current, setCurrent] = useState(0);
  const [xpData, setXpData] = useState<UserXPData | null>(null);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef<ReturnType<typeof setInterval>>(undefined);

  useEffect(() => {
    Promise.all([
      fetch("/api/movies?category=trending").then((r) => r.json()),
      isSignedIn
        ? fetch("/api/user/xp").then((r) => r.json())
        : Promise.resolve(null),
    ])
      .then(([moviesRes, xpRes]) => {
        if (moviesRes?.data?.length > 0) setMovies(moviesRes.data);
        if (xpRes?.data) setXpData(xpRes.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isSignedIn]);

  useEffect(() => {
    if (movies.length < 2) return;
    timerRef.current = setInterval(() => {
      setCurrent((p) => (p + 1) % movies.length);
    }, 6000);
    return () => clearInterval(timerRef.current);
  }, [movies.length]);

  const movie = movies[current];

  return (
    <Box
      style={{
        position: "relative",
        height: 440,
        overflow: "hidden",
      }}
    >
      {/* ─── Backdrop layer ─── */}
      {movies.map((m, i) => (
        <Box
          key={m.id}
          style={{
            position: "absolute",
            inset: 0,
            opacity: i === current ? 1 : 0,
            transition: "opacity 1s ease",
          }}
        >
          {m.backdrop_path && (
            <Image
              src={tmdbImage.backdrop(m.backdrop_path, "w1280") ?? ""}
              alt=""
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          )}
        </Box>
      ))}

      {/* ─── Gradient overlays ─── */}
      <Box
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(10,10,15,0.3) 0%, rgba(10,10,15,0.85) 80%, #0a0a0f 100%)",
        }}
      />
      <Box
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to right, rgba(124,58,237,0.08) 0%, transparent 50%)",
        }}
      />

      {/* ─── Content ─── */}
      <Box
        style={{
          position: "relative",
          zIndex: 1,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "24px 20px 20px",
        }}
      >
        {/* ─── Top bar: greeting + XP ─── */}
        <Box>
          <Text
            size="xs"
            c="gray.5"
            fw={500}
            mb={2}
            style={{ letterSpacing: 0.3 }}
          >
            {formatDate()}
          </Text>
          <Group gap="sm" align="center" wrap="wrap">
            <Text
              size="28px"
              fw={700}
              c="white"
              style={{
                lineHeight: 1.15,
                fontFamily: "var(--font-display)",
              }}
            >
              {getGreeting()}, {displayName}
            </Text>

            {xpData && (
              <Paper
                px="sm"
                py={4}
                radius="xl"
                style={{
                  background: "rgba(124,58,237,0.2)",
                  border: "1px solid rgba(124,58,237,0.3)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Trophy size={14} color="#a78bfa" />
                <Text size="xs" c="violet.3" fw={600}>
                  Lvl {xpData.level}
                </Text>
                <Box
                  style={{
                    width: 60,
                    height: 4,
                    borderRadius: 2,
                    background: "rgba(255,255,255,0.1)",
                    overflow: "hidden",
                  }}
                >
                  <Box
                    style={{
                      height: "100%",
                      width: `${xpData.progress}%`,
                      background:
                        "linear-gradient(90deg, #7c3aed, #ec4899)",
                      borderRadius: 2,
                      transition: "width 0.5s ease",
                    }}
                  />
                </Box>
                <Text size="10px" c="gray.5">
                  {xpData.totalXp.toLocaleString()} XP
                </Text>
              </Paper>
            )}
          </Group>
        </Box>

        {/* ─── Featured movie ─── */}
        <Box>
          {loading ? (
            <Box>
              <Box
                style={{
                  height: 20,
                  width: "40%",
                  borderRadius: 4,
                  background:
                    "linear-gradient(90deg, rgba(255,255,255,0.04), rgba(255,255,255,0.09), rgba(255,255,255,0.04))",
                  backgroundSize: "200% 100%",
                  animation: "shimmer 1.5s ease-in-out infinite",
                }}
              />
              <Box
                style={{
                  height: 36,
                  width: "70%",
                  borderRadius: 4,
                  marginTop: 8,
                  background:
                    "linear-gradient(90deg, rgba(255,255,255,0.04), rgba(255,255,255,0.09), rgba(255,255,255,0.04))",
                  backgroundSize: "200% 100%",
                  animation: "shimmer 1.5s ease-in-out infinite",
                }}
              />
            </Box>
          ) : movie ? (
            <Box style={{ animation: "fadeIn 0.5s ease" }} key={movie.id}>
              <Group gap="xs" mb={6} align="center">
                <Badge
                  size="sm"
                  radius="xl"
                  variant="light"
                  color="violet"
                  leftSection={<TrendingUp size={10} />}
                  styles={{ label: { fontWeight: 600, fontSize: 10 } }}
                >
                  Trending Now
                </Badge>
                <Badge
                  size="sm"
                  radius="xl"
                  variant="light"
                  color="orange"
                  leftSection={<Sparkles size={10} />}
                  styles={{ label: { fontWeight: 600, fontSize: 10 } }}
                >
                  #{current + 1} in feed
                </Badge>
              </Group>

              <Group gap="md" align="flex-end" wrap="nowrap">
                <Box style={{ flexShrink: 0 }}>
                  <Image
                    src={tmdbImage.poster(movie.poster_path, "w185") ?? ""}
                    alt={movie.title}
                    w={76}
                    h={114}
                    fit="cover"
                    radius="md"
                    fallbackSrc="/placeholder-poster.svg"
                    style={{
                      boxShadow: "0 8px 30px rgba(0,0,0,0.5)",
                    }}
                  />
                </Box>

                <Box style={{ flex: 1, minWidth: 0 }}>
                  <Text
                    size="xl"
                    fw={700}
                    c="white"
                    style={{
                      fontFamily: "var(--font-display)",
                      lineHeight: 1.2,
                    }}
                  >
                    {movie.title}
                  </Text>

                  <Group gap={8} mt={4} align="center" wrap="wrap">
                    <Group gap={4} align="center">
                      <Star
                        size={14}
                        fill="var(--mantine-color-yellow-6)"
                        color="var(--mantine-color-yellow-6)"
                      />
                      <Text size="sm" fw={600} c="yellow.5">
                        {movie.vote_average.toFixed(1)}
                      </Text>
                    </Group>
                    {movie.release_date && (
                      <Text size="sm" c="gray.5">
                        {movie.release_date.slice(0, 4)}
                      </Text>
                    )}
                    <Text size="sm" c="gray.5">
                      {genreNames(movie.genre_ids)}
                    </Text>
                  </Group>

                  <Text
                    size="xs"
                    c="gray.5"
                    lineClamp={2}
                    mt={6}
                    style={{ maxWidth: 480, lineHeight: 1.5 }}
                  >
                    {movie.overview}
                  </Text>

                  <Group gap="sm" mt="sm">
                    <Button
                      component={Link}
                      href={`/movies/${movie.id}`}
                      variant="gradient"
                      gradient={{ from: "#7c3aed", to: "#ec4899", deg: 135 }}
                      size="sm"
                      radius="xl"
                      rightSection={<ChevronRight size={16} />}
                      styles={{
                        root: {
                          boxShadow: "0 4px 16px rgba(124,58,237,0.35)",
                        },
                      }}
                    >
                      View Movie
                    </Button>
                  </Group>
                </Box>
              </Group>
            </Box>
          ) : null}
        </Box>

        {/* ─── Dot navigation ─── */}
        {movies.length > 1 && (
          <Group gap={6} justify="center">
            {movies.slice(0, 7).map((_, i) => (
              <Box
                key={i}
                component="button"
                onClick={() => setCurrent(i)}
                style={{
                  width: i === current ? 24 : 8,
                  height: 8,
                  borderRadius: 4,
                  border: "none",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                  background:
                    i === current
                      ? "linear-gradient(90deg, #7c3aed, #ec4899)"
                      : "rgba(255,255,255,0.2)",
                }}
              />
            ))}
          </Group>
        )}
      </Box>
    </Box>
  );
}
