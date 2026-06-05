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
} from "@mantine/core";
import {
  Play,
  Star,
  TrendingUp,
  Trophy,
  Bookmark,
} from "lucide-react";
import { useUser } from "@clerk/nextjs";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { tmdbImage } from "@/lib/tmdb/client";
import { GENRES } from "@/lib/tmdb/genres";
import { useMoviesList } from "@/lib/queries/movies";
import { useUserXP } from "@/lib/queries/user";
import { HeroSearch } from "./HeroSearch";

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
  const { data: movies, isLoading: loading } = useMoviesList({ category: "trending" });
  const { data: xpData } = useUserXP();
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval>>(undefined);

  const movieList = movies || [];

  useEffect(() => {
    if (movieList.length < 2 || paused) return;
    timerRef.current = setInterval(() => {
      setCurrent((p) => (p + 1) % movieList.length);
    }, 7000);
    return () => clearInterval(timerRef.current);
  }, [movieList.length, paused]);

  const movie = movieList[current];

  return (
    <Box
      style={{ position: "relative", height: 520, overflow: "hidden" }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <AnimatePresence mode="wait">
        {movie?.backdrop_path && (
          <motion.div
            key={movie.id}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
            style={{ position: "absolute", inset: 0 }}
          >
            <Image
              src={tmdbImage.backdrop(movie.backdrop_path, "w1280") ?? ""}
              alt=""
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <Box
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.8) 70%, var(--mantine-color-cineSphereDark-0) 100%)",
        }}
      />

      <Box
        style={{
          position: "relative",
          zIndex: 1,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "28px 24px 20px",
        }}
      >
        <Box>
          <Box
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
            }}
          >
            <Box>
              <motion.div
                key={`date-${current}`}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <Text size="xs" c="gray.5" fw={500} mb={2} style={{ letterSpacing: 0.3 }}>
                  {formatDate()}
                </Text>
              </motion.div>
              <Group gap="sm" align="center" wrap="wrap">
                <motion.div
                  key={`greeting-${current}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 }}
                >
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
                </motion.div>

                {xpData && (
                  <Paper
                    px="sm"
                    py={4}
                    radius="xl"
                    style={{
                      background: "rgba(245,158,11,0.15)",
                      border: "1px solid rgba(245,158,11,0.25)",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <Trophy size={14} color="#f59e0b" />
                    <Text size="xs" c="amber.5" fw={600}>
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
                          background: "#d97706",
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

            <HeroSearch />
          </Box>
        </Box>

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
            <Box>
              <motion.div
                key={movie.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.15 }}
              >
                <Group gap="xs" mb={8} align="center">
                  <Badge
                    size="sm"
                    radius="xl"
                    variant="light"
                    color="amber"
                    leftSection={<TrendingUp size={10} />}
                    styles={{ label: { fontWeight: 600, fontSize: 10 } }}
                  >
                    Trending Now
                  </Badge>
                  <Badge
                    size="sm"
                    radius="xl"
                    variant="light"
                    color="gray"
                    styles={{ label: { fontWeight: 600, fontSize: 10 } }}
                  >
                    #{current + 1}
                  </Badge>
                </Group>

                <Group gap="lg" align="flex-end" wrap="nowrap">
                  <Box style={{ flexShrink: 0 }}>
                    <Image
                      src={tmdbImage.poster(movie.poster_path, "w342") ?? ""}
                      alt={movie.title}
                      w={90}
                      h={135}
                      fit="cover"
                      radius="md"
                      fallbackSrc="/placeholder-poster.svg"
                      style={{
                        boxShadow: "0 12px 40px rgba(0,0,0,0.6)",
                        borderRadius: 8,
                      }}
                    />
                  </Box>

                  <Box style={{ flex: 1, minWidth: 0 }}>
                    <Text
                      size="28px"
                      fw={700}
                      c="white"
                      style={{
                        fontFamily: "var(--font-display)",
                        lineHeight: 1.15,
                      }}
                    >
                      {movie.title}
                    </Text>

                    <Group gap={10} mt={6} align="center" wrap="wrap">
                      <Group gap={4} align="center">
                        <Star
                          size={15}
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
                      size="sm"
                      c="gray.5"
                      lineClamp={2}
                      mt={8}
                      style={{ maxWidth: 520, lineHeight: 1.6 }}
                    >
                      {movie.overview}
                    </Text>

                    <Group gap="sm" mt="md">
                      <Button
                        component={Link}
                        href={`/movies/${movie.id}`}
                        color="#d97706"
                        size="md"
                        radius="xl"
                        rightSection={<Play size={16} />}
                      >
                        Watch Now
                      </Button>
                      <Button
                        variant="outline"
                        color="gray"
                        size="md"
                        radius="xl"
                        leftSection={<Bookmark size={16} />}
                        styles={{
                          root: {
                            borderColor: "rgba(255,255,255,0.15)",
                            color: "rgba(255,255,255,0.7)",
                          },
                        }}
                      >
                        Save
                      </Button>
                    </Group>
                  </Box>
                </Group>
              </motion.div>
            </Box>
          ) : null}
        </Box>

        {movieList.length > 1 && (
          <Box>
            <Group gap={8} justify="flex-start" wrap="nowrap">
              {movieList.slice(0, 7).map((m, i) => (
                <Box
                  key={m.id}
                  component="button"
                  onClick={() => setCurrent(i)}
                  style={{
                    position: "relative",
                    width: i === current ? 80 : 60,
                    height: 40,
                    borderRadius: 6,
                    overflow: "hidden",
                    border: i === current
                      ? "2px solid #f59e0b"
                      : "2px solid rgba(255,255,255,0.1)",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    padding: 0,
                    flexShrink: 0,
                    opacity: i === current ? 1 : 0.5,
                  }}
                >
                  {m.backdrop_path && (
                    <Image
                      src={tmdbImage.backdrop(m.backdrop_path, "w300") ?? ""}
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
            </Group>
          </Box>
        )}
      </Box>
    </Box>
  );
}
