"use client";

import { useState, useEffect } from "react";
import {
  Box,
  Group,
  Paper,
  Text,
  UnstyledButton,
  Badge,
  Image,
  Anchor,
} from "@mantine/core";
import {
  Edit3,
  Tv,
  UserPlus,
  Swords,
  TrendingUp,
  Star,
  ChevronRight,
  Trophy,
} from "lucide-react";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { tmdbImage } from "@/lib/tmdb/client";
import { GENRES } from "@/lib/tmdb/genres";
import type { TMDBMovieListItem } from "@/lib/tmdb/types";

interface UserXPData {
  totalXp: number;
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progress: number;
  moviesWatched: number;
  reviewsCount: number;
  commentsCount: number;
  likesReceived: number;
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good evening";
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
    .join(", ");
}

export function HomeTopBar() {
  const { user, isSignedIn } = useUser();
  const displayName =
    isSignedIn && user ? user.firstName || user.username || "there" : "there";
  const [featured, setFeatured] = useState<TMDBMovieListItem | null>(null);
  const [xpData, setXpData] = useState<UserXPData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/movies?category=trending&page=1").then((r) => r.json()),
      isSignedIn
        ? fetch("/api/user/xp").then((r) => r.json())
        : Promise.resolve(null),
    ])
      .then(([moviesRes, xpRes]) => {
        if (moviesRes?.data?.length > 0) setFeatured(moviesRes.data[0]);
        if (xpRes?.data) setXpData(xpRes.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isSignedIn]);

  return (
    <Box>
      {/* ─── Greeting ─── */}
      <Box px="md" pt="lg" pb="md">
        <Text size="xs" c="gray.6" fw={500} mb={2}>
          {formatDate()}
        </Text>
        <Text size="28px" fw={700} c="white" style={{ lineHeight: 1.15 }}>
          {getGreeting()}, {displayName}
        </Text>
        <Text size="sm" c="gray.5" mt={4}>
          What are you watching today?
        </Text>

        <Group gap="xs" mt="md">
          <Badge
            size="lg"
            radius="xl"
            variant="light"
            color="violet"
            leftSection={<TrendingUp size={12} />}
            styles={{ label: { fontWeight: 600 } }}
          >
            Trending Now
          </Badge>
          {xpData && (
            <Badge
              size="lg"
              radius="xl"
              variant="light"
              color="gray"
              leftSection={<Trophy size={12} />}
              styles={{ label: { fontWeight: 500 } }}
            >
              Level {xpData.level} &middot;{" "}
              {xpData.totalXp.toLocaleString()} XP
            </Badge>
          )}
        </Group>

        {/* XP progress bar — subtle */}
        {xpData && (
          <Box mt="md">
            <Box
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 4,
              }}
            >
              <Text size="10px" c="gray.6">
                {xpData.moviesWatched} watched &middot; {xpData.reviewsCount}{" "}
                reviews
              </Text>
              <Text size="10px" c="gray.6">
                Level {xpData.level + 1} in{" "}
                {(xpData.nextLevelXp - xpData.totalXp).toLocaleString()} XP
              </Text>
            </Box>
            <Box
              style={{
                height: 4,
                borderRadius: 2,
                background: "rgba(255,255,255,0.06)",
                overflow: "hidden",
              }}
            >
              <Box
                style={{
                  height: "100%",
                  width: `${xpData.progress}%`,
                  background: "linear-gradient(90deg, #7c3aed, #ec4899)",
                  borderRadius: 2,
                  transition: "width 0.5s ease",
                }}
              />
            </Box>
          </Box>
        )}
      </Box>

      {/* ─── Featured movie hero ─── */}
      {featured ? (
        <Box px="md" pb="md">
          <Paper
            radius="lg"
            style={{
              position: "relative",
              overflow: "hidden",
              minHeight: 180,
              background: "var(--mantine-color-cineSphereDark-1)",
              border: "1px solid var(--mantine-color-default-border)",
            }}
          >
            {/* Backdrop image */}
            {featured.backdrop_path && (
              <Box
                style={{
                  position: "absolute",
                  inset: 0,
                }}
              >
                <Image
                  src={
                    tmdbImage.backdrop(featured.backdrop_path, "w780") ?? ""
                  }
                  alt=""
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
              </Box>
            )}

            {/* Dark overlay */}
            <Box
              style={{
                position: "absolute",
                inset: 0,
                background: featured.backdrop_path
                  ? "linear-gradient(to right, rgba(14,14,22,0.92) 0%, rgba(14,14,22,0.7) 50%, rgba(14,14,22,0.4) 100%)"
                  : "none",
              }}
            />

            {/* Content */}
            <Box
              p="md"
              style={{
                position: "relative",
                zIndex: 1,
                display: "flex",
                gap: 16,
                alignItems: "center",
                minHeight: 180,
              }}
            >
              {/* Poster */}
              <Box style={{ flexShrink: 0, width: 80 }}>
                <Image
                  src={tmdbImage.poster(featured.poster_path, "w185") ?? ""}
                  alt={featured.title}
                  w={80}
                  h={120}
                  fit="cover"
                  radius="md"
                  fallbackSrc="/placeholder-poster.svg"
                  style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.4)" }}
                />
              </Box>

              {/* Details */}
              <Box style={{ flex: 1, minWidth: 0 }}>
                <Text size="xs" c="violet.4" fw={600} tt="uppercase" mb={2}>
                  Trending Today
                </Text>
                <Text size="xl" fw={700} c="white" truncate>
                  {featured.title}
                </Text>
                <Group gap={6} mt={4}>
                  <Group gap={2}>
                    <Star
                      size={14}
                      fill="var(--mantine-color-yellow-6)"
                      color="var(--mantine-color-yellow-6)"
                    />
                    <Text size="sm" fw={600} c="yellow.5">
                      {featured.vote_average.toFixed(1)}
                    </Text>
                  </Group>
                  <Text size="sm" c="gray.5">
                    &middot;
                  </Text>
                  <Text size="sm" c="gray.5">
                    {genreNames(featured.genre_ids)}
                  </Text>
                  {featured.release_date && (
                    <>
                      <Text size="sm" c="gray.5">
                        &middot;
                      </Text>
                      <Text size="sm" c="gray.5">
                        {featured.release_date.slice(0, 4)}
                      </Text>
                    </>
                  )}
                </Group>
                <Text size="xs" c="gray.6" mt={4} lineClamp={2}>
                  {featured.overview}
                </Text>
                <Anchor
                  component={Link}
                  href={`/movies/${featured.id}`}
                  size="sm"
                  c="violet.4"
                  fw={600}
                  mt="sm"
                  style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
                >
                  View details <ChevronRight size={14} />
                </Anchor>
              </Box>
            </Box>
          </Paper>
        </Box>
      ) : loading ? (
        <Box px="md" pb="md">
          <Paper
            radius="lg"
            style={{
              minHeight: 180,
              background: "var(--mantine-color-cineSphereDark-1)",
              border: "1px solid var(--mantine-color-default-border)",
              overflow: "hidden",
            }}
          >
            <Box
              p="md"
              style={{
                display: "flex",
                gap: 16,
                alignItems: "center",
                minHeight: 180,
              }}
            >
              <Box
                style={{
                  width: 80,
                  height: 120,
                  borderRadius: 8,
                  flexShrink: 0,
                  backgroundImage:
                    "linear-gradient(90deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.09) 50%, rgba(255,255,255,0.04) 100%)",
                  backgroundSize: "200% 100%",
                  animation: "shimmer 1.5s ease-in-out infinite",
                }}
              />
              <Box style={{ flex: 1 }}>
                <Box
                  style={{
                    height: 12,
                    width: "30%",
                    borderRadius: 4,
                    backgroundImage:
                      "linear-gradient(90deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.09) 50%, rgba(255,255,255,0.04) 100%)",
                    backgroundSize: "200% 100%",
                    animation: "shimmer 1.5s ease-in-out infinite",
                  }}
                />
                <Box
                  style={{
                    height: 24,
                    width: "70%",
                    borderRadius: 4,
                    marginTop: 8,
                    backgroundImage:
                      "linear-gradient(90deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.09) 50%, rgba(255,255,255,0.04) 100%)",
                    backgroundSize: "200% 100%",
                    animation: "shimmer 1.5s ease-in-out infinite",
                  }}
                />
                <Box
                  style={{
                    height: 14,
                    width: "50%",
                    borderRadius: 4,
                    marginTop: 8,
                    backgroundImage:
                      "linear-gradient(90deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.09) 50%, rgba(255,255,255,0.04) 100%)",
                    backgroundSize: "200% 100%",
                    animation: "shimmer 1.5s ease-in-out infinite",
                  }}
                />
                <Box
                  style={{
                    height: 36,
                    width: "40%",
                    borderRadius: 4,
                    marginTop: 12,
                    backgroundImage:
                      "linear-gradient(90deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.09) 50%, rgba(255,255,255,0.04) 100%)",
                    backgroundSize: "200% 100%",
                    animation: "shimmer 1.5s ease-in-out infinite",
                  }}
                />
              </Box>
            </Box>
          </Paper>
        </Box>
      ) : null}

      {/* ─── Quick actions row ─── */}
      <Box px="md" pb="md">
        <Group gap="sm" grow>
          <ActionPill
            href="/create"
            icon={<Edit3 size={18} />}
            label="Review"
          />
          <ActionPill
            href="/movies"
            icon={<Tv size={18} />}
            label="Movies"
          />
          <ActionPill
            href="/explore"
            icon={<UserPlus size={18} />}
            label="Friends"
          />
          <ActionPill
            href="/battles"
            icon={<Swords size={18} />}
            label="Battle"
          />
        </Group>
      </Box>
    </Box>
  );
}

/* ─── Action pill ─── */
function ActionPill({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <UnstyledButton
      component={Link}
      href={href}
      style={{ textDecoration: "none", flex: 1 }}
    >
      <Paper
        p="xs"
        radius="xl"
        style={{
          background: "var(--mantine-color-cineSphereDark-1)",
          border: "1px solid var(--mantine-color-default-border)",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          transition: "border-color 0.15s",
        }}
      >
        <Box c="violet.5" style={{ display: "flex" }}>
          {icon}
        </Box>
        <Text size="sm" fw={600} c="white">
          {label}
        </Text>
      </Paper>
    </UnstyledButton>
  );
}
