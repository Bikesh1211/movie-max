"use client";

import { useState, useEffect, useRef, memo } from "react";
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
    .join(" \u00b7 ");
}

const backdropTransition = {
  duration: 0.8,
  ease: "easeInOut" as const,
};

const contentTransition = {
  duration: 0.4,
};

const Greeting = memo(function Greeting({ displayName }: { displayName: string }) {
  return (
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
  );
});

function XpBadge({ xpData }: { xpData: { level: number; progress: number; totalXp: number } }) {
  return (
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
  );
}

const MovieSlide = memo(function MovieSlide({ movie }: { movie: NonNullable<ReturnType<typeof useMoviesList>["data"]>[number] }) {
  return (
    <Box>
      <motion.div
        key={movie.id}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={contentTransition}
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
  );
});

function ThumbnailStrip({
  movies,
  current,
  onSelect,
}: {
  movies: { id: number; backdrop_path: string | null }[];
  current: number;
  onSelect: (i: number) => void;
}) {
  return (
    <Group gap={8} justify="flex-start" wrap="nowrap">
      {movies.slice(0, 7).map((m, i) => (
        <Box
          key={m.id}
          component="button"
          onClick={() => onSelect(i)}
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
  );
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
      {movie?.backdrop_path && (
        <AnimatePresence mode="wait">
          <motion.div
            key={movie.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={backdropTransition}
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
        </AnimatePresence>
      )}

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
              <Text size="xs" c="gray.5" fw={500} mb={2} style={{ letterSpacing: 0.3 }}>
                {formatDate()}
              </Text>
              <Group gap="sm" align="center" wrap="wrap">
                <Greeting displayName={displayName} />
                {xpData && <XpBadge xpData={xpData} />}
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
            <MovieSlide movie={movie} />
          ) : null}
        </Box>

        {movieList.length > 1 && (
          <ThumbnailStrip movies={movieList} current={current} onSelect={setCurrent} />
        )}
      </Box>
    </Box>
  );
}
