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
  SimpleGrid,
  Anchor,
} from "@mantine/core";
import {
  Edit3,
  Tv,
  UserPlus,
  Swords,
  Sparkles,
  TrendingUp,
  Clapperboard,
  Star,
  Eye,
  MessageSquare,
  Heart,
  MessageCircle,
  ChevronRight,
  Trophy,
  Zap,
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
    .join(", ");
}

const GRADIENT = "linear-gradient(135deg, #1a0a2e 0%, #2d1b69 30%, #7c3aed 70%, #ec4899 100%)";

export function HomeTopBar() {
  const { user, isSignedIn } = useUser();
  const displayName = isSignedIn && user ? user.firstName || user.username || "there" : "there";
  const [featured, setFeatured] = useState<TMDBMovieListItem | null>(null);
  const [xpData, setXpData] = useState<UserXPData | null>(null);
  const [topGenres, setTopGenres] = useState<string[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/movies?category=trending&page=1").then((r) => r.json()),
      isSignedIn ? fetch("/api/user/xp").then((r) => r.json()) : Promise.resolve(null),
      isSignedIn ? fetch("/api/user/taste-summary").then((r) => r.json()) : Promise.resolve(null),
    ])
      .then(([moviesRes, xpRes, tasteRes]) => {
        if (moviesRes?.data?.length > 0) setFeatured(moviesRes.data[0]);
        if (xpRes?.data) setXpData(xpRes.data);
        if (tasteRes?.data?.topGenres) setTopGenres(tasteRes.data.topGenres);
      })
      .catch(() => {});
  }, [isSignedIn]);

  return (
    <Box>
      {/* ─── Greeting banner ─── */}
      <Box
        px="md"
        pt="lg"
        pb={featured ? 0 : "md"}
        style={{
          background: GRADIENT,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Box
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse at 80% 20%, rgba(236,72,153,0.15) 0%, transparent 60%)",
            pointerEvents: "none",
          }}
        />
        <Box style={{ position: "relative", zIndex: 1 }}>
          <Group gap={6} mb={4}>
            <Sparkles size={14} color="var(--mantine-color-violet-3)" />
            <Text size="xs" c="violet.3" fw={500} style={{ letterSpacing: 0.5 }}>
              {formatDate()}
            </Text>
          </Group>
          <Group justify="space-between" align="flex-end">
            <Box>
              <Text size="28px" fw={700} c="white" style={{ lineHeight: 1.2 }}>
                {getGreeting()}, {displayName}
              </Text>
              <Text size="sm" c="gray.4" mt={2}>
                What are you watching today?
              </Text>
            </Box>
            {xpData && (
              <Group gap={4} visibleFrom="sm">
                <Badge
                  size="lg"
                  radius="xl"
                  variant="gradient"
                  gradient={{ from: "violet", to: "pink", deg: 135 }}
                  leftSection={<Trophy size={12} />}
                  styles={{ label: { fontWeight: 600 } }}
                >
                  Level {xpData.level}
                </Badge>
              </Group>
            )}
          </Group>
          <Group gap="xs" mt="sm">
            <Badge
              size="lg"
              radius="xl"
              variant="gradient"
              gradient={{ from: "violet", to: "pink", deg: 135 }}
              leftSection={<TrendingUp size={12} />}
              styles={{ label: { fontWeight: 600 } }}
            >
              Trending Now
            </Badge>
            <Badge
              size="lg"
              radius="xl"
              variant="outline"
              color="gray.4"
              leftSection={<Clapperboard size={12} />}
              styles={{ label: { fontWeight: 500 } }}
              style={{ borderColor: "rgba(255,255,255,0.2)" }}
            >
              {xpData ? `${xpData.moviesWatched} watched` : "42 new this week"}
            </Badge>
          </Group>
        </Box>
      </Box>

      {/* ─── Featured movie spotlight ─── */}
      {featured && (
        <Box px="md" mt={-24} style={{ position: "relative", zIndex: 3 }}>
          <Paper
            radius="lg"
            style={{
              background: "var(--mantine-color-cineSphereDark-1)",
              border: "1px solid var(--mantine-color-default-border)",
              overflow: "hidden",
              backdropFilter: "blur(12px)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
            }}
          >
            <Group gap={0} align="stretch" wrap="nowrap">
              {/* Poster */}
              <Box
                style={{
                  width: 110,
                  flexShrink: 0,
                  position: "relative",
                }}
              >
                <Image
                  src={tmdbImage.poster(featured.poster_path, "w185") ?? ""}
                  alt={featured.title}
                  h="100%"
                  fit="cover"
                  fallbackSrc="/placeholder-poster.svg"
                />
                <Box
                  style={{
                    position: "absolute",
                    top: 6,
                    left: 6,
                    background: "rgba(0,0,0,0.7)",
                    borderRadius: 6,
                    padding: "2px 6px",
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                  }}
                >
                  <Star size={10} fill="var(--mantine-color-yellow-6)" color="var(--mantine-color-yellow-6)" />
                  <Text size="xs" fw={700} c="yellow.5">
                    {featured.vote_average.toFixed(1)}
                  </Text>
                </Box>
              </Box>

              {/* Details */}
              <Box p="md" style={{ flex: 1, minWidth: 0 }}>
                <Text size="xs" c="violet.4" fw={600} style={{ letterSpacing: 0.5, textTransform: "uppercase" }} mb={2}>
                  Featured Today
                </Text>
                <Text size="lg" fw={700} c="white" truncate>
                  {featured.title}
                </Text>
                <Text size="xs" c="gray.5" mt={2} lineClamp={2}>
                  {genreNames(featured.genre_ids)}
                  {featured.release_date && ` · ${featured.release_date.slice(0, 4)}`}
                </Text>
                <Text size="xs" c="gray.6" mt={4} lineClamp={2}>
                  {featured.overview}
                </Text>
                <Anchor
                  component={Link}
                  href={`/movies/${featured.id}`}
                  size="xs"
                  c="violet.4"
                  fw={600}
                  mt="xs"
                  style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
                >
                  View details <ChevronRight size={12} />
                </Anchor>
              </Box>
            </Group>
          </Paper>
        </Box>
      )}

      {/* ─── XP Progress + Stats ─── */}
      {isSignedIn && xpData && (
        <Box px="md" pt="sm">
          <Paper
            p="md"
            radius="lg"
            style={{
              background: "var(--mantine-color-cineSphereDark-1)",
              border: "1px solid var(--mantine-color-default-border)",
            }}
          >
            {/* Level header */}
            <Group justify="space-between" align="flex-start" mb="xs">
              <Group gap="sm">
                <Box
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: "linear-gradient(135deg, #7c3aed, #ec4899)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Trophy size={22} color="white" />
                </Box>
                <Box>
                  <Text size="sm" fw={700} c="white">
                    Level {xpData.level} &middot; {xpData.title}
                  </Text>
                  <Text size="xs" c="gray.5">
                    {xpData.totalXp.toLocaleString()} total XP
                  </Text>
                </Box>
              </Group>
              <Text size="xs" c="gray.5" ta="right" style={{ lineHeight: 1.3 }}>
                {(xpData.nextLevelXp - xpData.totalXp).toLocaleString()}
                <br />
                XP to next level
              </Text>
            </Group>

            {/* XP progress bar */}
            <Box
              style={{
                height: 8,
                borderRadius: 4,
                background: "rgba(255,255,255,0.06)",
                overflow: "hidden",
              }}
            >
              <Box
                style={{
                  height: "100%",
                  width: `${xpData.progress}%`,
                  background: "linear-gradient(90deg, #7c3aed, #ec4899)",
                  borderRadius: 4,
                  transition: "width 0.5s ease",
                }}
              />
            </Box>
            <Group justify="space-between" mt={4}>
              <Text size="10px" c="gray.6">
                {xpData.currentLevelXp.toLocaleString()} XP
              </Text>
              <Text size="10px" c="gray.6">
                {xpData.nextLevelXp.toLocaleString()} XP
              </Text>
            </Group>

            {/* Stat counters */}
            <SimpleGrid cols={{ base: 4 }} spacing="xs" mt="md">
              <StatMini
                icon={<Eye size={14} />}
                value={xpData.moviesWatched}
                label="Watched"
                bgColor="var(--mantine-color-blue-9)"
              />
              <StatMini
                icon={<MessageSquare size={14} />}
                value={xpData.reviewsCount}
                label="Reviews"
                bgColor="var(--mantine-color-orange-9)"
              />
              <StatMini
                icon={<MessageCircle size={14} />}
                value={xpData.commentsCount}
                label="Comments"
                bgColor="var(--mantine-color-teal-9)"
              />
              <StatMini
                icon={<Heart size={14} />}
                value={xpData.likesReceived}
                label="Likes"
                bgColor="var(--mantine-color-pink-9)"
              />
            </SimpleGrid>

            {/* How to earn XP */}
            <Group gap={6} mt="sm" pt="sm" style={{ borderTop: "1px solid var(--mantine-color-default-border)" }}>
              <Zap size={12} color="var(--mantine-color-yellow-6)" />
              <Text size="10px" c="gray.6">
                Watch a movie (+50 XP) &middot; Write a review (+25 XP) &middot; Rate (+10 XP) &middot; Comment (+5 XP)
              </Text>
            </Group>
          </Paper>

          {/* Top genres */}
          {topGenres.length > 0 && (
            <Group gap={6} mt="sm">
              <Text size="xs" c="gray.5" fw={500}>
                Your taste:
              </Text>
              {topGenres.map((genre) => (
                <Badge
                  key={genre}
                  size="sm"
                  radius="xl"
                  variant="light"
                  color="violet"
                  styles={{ label: { fontWeight: 500 } }}
                >
                  {genre}
                </Badge>
              ))}
            </Group>
          )}
        </Box>
      )}

      {/* ─── Quick actions 2×2 grid ─── */}
      <Box px="md" pt="sm" pb="xs">
        <SimpleGrid cols={{ base: 2 }} spacing="sm">
          <ActionCard
            href="/create"
            icon={<Edit3 size={22} />}
            label="Write Review"
            description="Share your thoughts"
            gradient="linear-gradient(135deg, #7c3aed, #a855f7)"
          />
          <ActionCard
            href="/movies"
            icon={<Tv size={22} />}
            label="Browse Movies"
            description="Discover trending films"
            gradient="linear-gradient(135deg, #2563eb, #60a5fa)"
          />
          <ActionCard
            href="/explore"
            icon={<UserPlus size={22} />}
            label="Find Friends"
            description="Connect with movie lovers"
            gradient="linear-gradient(135deg, #0d9488, #2dd4bf)"
          />
          <ActionCard
            href="/battles"
            icon={<Swords size={22} />}
            label="Start Battle"
            description="Pit movies head-to-head"
            gradient="linear-gradient(135deg, #ea580c, #f97316)"
          />
        </SimpleGrid>
      </Box>
    </Box>
  );
}

/* ─── Mini stat counter ─── */
function StatMini({
  icon,
  value,
  label,
  bgColor,
}: {
  icon: React.ReactNode;
  value: number;
  label: string;
  bgColor: string;
}) {
  return (
    <Box style={{ textAlign: "center" }}>
      <Box
        style={{
          width: 32,
          height: 32,
          borderRadius: "50%",
          background: bgColor,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto 4px",
        }}
      >
        {icon}
      </Box>
      <Text size="sm" fw={700} c="white">
        {value}
      </Text>
      <Text size="10px" c="gray.5">
        {label}
      </Text>
    </Box>
  );
}

/* ─── Individual action card ─── */
function ActionCard({
  href,
  icon,
  label,
  description,
  gradient,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  description: string;
  gradient: string;
}) {
  return (
    <UnstyledButton
      component={Link}
      href={href}
      style={{ textDecoration: "none" }}
    >
      <Paper
        p="md"
        radius="lg"
        style={{
          background: "var(--mantine-color-cineSphereDark-1)",
          border: "1px solid var(--mantine-color-default-border)",
          cursor: "pointer",
          transition: "transform 0.2s, box-shadow 0.2s",
        }}
      >
        <Group gap="md" align="flex-start" wrap="nowrap">
          <Box
            style={{
              width: 46,
              height: 46,
              borderRadius: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: gradient,
              color: "white",
              flexShrink: 0,
              boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
            }}
          >
            {icon}
          </Box>
          <Box style={{ flex: 1, minWidth: 0 }}>
            <Text size="sm" fw={700} c="white">
              {label}
            </Text>
            <Text size="xs" c="gray.5" mt={2}>
              {description}
            </Text>
          </Box>
          <ChevronRight size={16} color="var(--mantine-color-gray-6)" style={{ flexShrink: 0, marginTop: 4 }} />
        </Group>
      </Paper>
    </UnstyledButton>
  );
}
