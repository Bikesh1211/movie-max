"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Box,
  Group,
  Paper,
  Text,
  Image,
  ActionIcon,
  Button,
  Stack,
  Loader,
  Tooltip,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  BookMarked,
  Flame,
  Plus,
  Star,
  Eye,
  Trash2,
  Clock,
  TrendingUp,
  Film,
} from "lucide-react";
import { useAuth } from "@clerk/nextjs";
import { AddMovieModal } from "@/components/diary/AddMovieModal";
import { tmdbImage } from "@/lib/tmdb/client";

interface DiaryEntry {
  id: string;
  status: string;
  rating: number | null;
  watchedAt: string | null;
  review: string | null;
  createdAt: string;
  movie: {
    id: number;
    title: string;
    posterPath: string | null;
    releaseDate: string | null;
    voteAverage: number | null;
  };
}

function relativeDate(dateStr: string): { label: string; detail: string } {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / 86400000);
  const sameYear = d.getFullYear() === now.getFullYear();

  const detail = d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
  });

  if (diffDays === 0) return { label: "Watched today", detail };
  if (diffDays === 1) return { label: "Watched yesterday", detail };
  if (diffDays < 7) return { label: `Watched ${diffDays} days ago`, detail };

  if (sameYear) {
    return { label: `Watched on ${detail}`, detail };
  }
  return { label: `Watched on ${detail}`, detail };
}

function monthYearLabel(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function isSameMonthYear(a: string, b: string) {
  const da = new Date(a);
  const db = new Date(b);
  return da.getMonth() === db.getMonth() && da.getFullYear() === db.getFullYear();
}

function calcStreak(entries: DiaryEntry[]): number {
  if (!entries.length) return 0;
  const dates = entries
    .filter((e) => e.watchedAt)
    .map((e) => {
      const d = new Date(e.watchedAt!);
      d.setHours(0, 0, 0, 0);
      return d.getTime();
    })
    .sort((a, b) => b - a);

  const unique = [...new Set(dates)].sort((a, b) => b - a);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayMs = today.getTime();

  if (unique[0] < todayMs - 86400000 * 2) return 0;

  let streak = 1;
  for (let i = 1; i < unique.length; i++) {
    const diff = (unique[i - 1] - unique[i]) / 86400000;
    if (diff === 1) streak++;
    else break;
  }
  return streak;
}

export default function DiaryPage() {
  const { isSignedIn } = useAuth();
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [opened, { open, close }] = useDisclosure(false);

  useEffect(() => {
    if (!isSignedIn) {
      setLoading(false);
      return;
    }
    fetch("/api/user-movies?status=watched")
      .then((r) => r.json())
      .then((json) => {
        setEntries(json.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [isSignedIn]);

  function handleAdded() {
    fetch("/api/user-movies?status=watched")
      .then((r) => r.json())
      .then((json) => setEntries(json.data || []));
  }

  async function handleDelete(movieId: number) {
    try {
      await fetch(`/api/user-movies/${movieId}`, { method: "DELETE" });
      setEntries((prev) => prev.filter((e) => e.movie.id !== movieId));
    } catch {
      // ignore
    }
  }

  const stats = useMemo(() => {
    const now = new Date();
    const thisMonth = entries.filter((e) => {
      if (!e.watchedAt) return false;
      return isSameMonthYear(e.watchedAt, now.toISOString());
    });
    const thisYear = entries.filter((e) => {
      if (!e.watchedAt) return false;
      return new Date(e.watchedAt).getFullYear() === now.getFullYear();
    });
    return {
      total: entries.length,
      thisMonth: thisMonth.length,
      thisYear: thisYear.length,
      streak: calcStreak(entries),
    };
  }, [entries]);

  const groups = useMemo(() => {
    const map = new Map<string, DiaryEntry[]>();
    for (const e of entries) {
      if (!e.watchedAt) continue;
      const key = monthYearLabel(e.watchedAt);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(e);
    }
    return [...map.entries()].sort((a, b) => {
      const da = new Date(a[1][0].watchedAt!);
      const db = new Date(b[1][0].watchedAt!);
      return db.getTime() - da.getTime();
    });
  }, [entries]);

  if (loading) {
    return (
      <Box p="xl" ta="center">
        <Loader />
      </Box>
    );
  }

  return (
    <Box>
      {/* Page header */}
      <Box px="md" pt="lg" pb="sm">
        <Group gap="sm" mb={2}>
          <BookMarked size={22} color="var(--mantine-color-violet-5)" />
          <Text size="xl" fw={700} c="white">
            Movie Diary
          </Text>
        </Group>
        <Text size="sm" c="gray.5">
          Every movie you&apos;ve watched, all in one place
        </Text>
      </Box>

      {/* Stats bar */}
      <Box px="md" pb="sm">
        <Paper
          p="md"
          radius="lg"
          style={{
            background: "var(--mantine-color-cineSphereDark-1)",
            border: "1px solid var(--mantine-color-default-border)",
          }}
        >
          {/* Year progress */}
          <Box mb="md">
            <Group justify="space-between" mb={4}>
              <Group gap={4}>
                <Film size={12} color="var(--mantine-color-gray-5)" />
                <Text size="xs" c="gray.5" fw={500}>
                  {new Date().getFullYear()} watch log
                </Text>
              </Group>
              <Text size="xs" c="gray.5">
                {stats.thisYear} movies
              </Text>
            </Group>
            <Box
              style={{
                height: 6,
                borderRadius: 3,
                background: "rgba(255,255,255,0.06)",
                overflow: "hidden",
              }}
            >
              <Box
                style={{
                  height: "100%",
                  width: `${Math.min((stats.thisYear / 52) * 100, 100)}%`,
                  background: "linear-gradient(90deg, #7c3aed, #ec4899)",
                  borderRadius: 3,
                  transition: "width 0.5s ease",
                }}
              />
            </Box>
          </Box>

          <Group gap="xl" justify="center">
            <Box ta="center">
              <Text size="28px" fw={700} c="white">
                {stats.total}
              </Text>
              <Text size="xs" c="gray.5">
                All time
              </Text>
            </Box>
            <Box ta="center">
              <Text size="28px" fw={700} c="white">
                {stats.thisMonth}
              </Text>
              <Text size="xs" c="gray.5">
                This month
              </Text>
            </Box>
            <Box ta="center">
              <Group gap={4} justify="center">
                <Flame
                  size={18}
                  color={
                    stats.streak > 0
                      ? "var(--mantine-color-orange-6)"
                      : "var(--mantine-color-gray-6)"
                  }
                  fill={
                    stats.streak > 0
                      ? "var(--mantine-color-orange-6)"
                      : "none"
                  }
                />
                <Text size="28px" fw={700} c="white">
                  {stats.streak}
                </Text>
              </Group>
              <Text size="xs" c="gray.5">
                Day streak
              </Text>
            </Box>
          </Group>
        </Paper>
      </Box>

      {/* Timeline */}
      {groups.length === 0 ? (
        <Box px="md">
          <Paper
            p="xl"
            radius="lg"
            ta="center"
            style={{
              background: "var(--mantine-color-cineSphereDark-1)",
              border: "1px solid var(--mantine-color-default-border)",
            }}
          >
            <Eye size={40} style={{ opacity: 0.3, marginBottom: 8 }} />
            <Text size="md" fw={600} c="gray.4">
              Your diary is empty
            </Text>
            <Text size="sm" c="dimmed" mt={4}>
              Start tracking the movies you watch
            </Text>
            <Button
              variant="gradient"
              gradient={{ from: "violet", to: "pink", deg: 135 }}
              mt="md"
              leftSection={<Plus size={16} />}
              onClick={open}
            >
              Add your first movie
            </Button>
          </Paper>
        </Box>
      ) : (
        <Box px="md" pb="xl">
          {groups.map(([label, items]) => (
            <Box key={label} mb="md">
              <Group gap={8} mb="sm">
                <Text
                  size="xs"
                  fw={700}
                  c="gray.5"
                  style={{ letterSpacing: 0.5 }}
                  tt="uppercase"
                >
                  {label}
                </Text>
                <Box
                  style={{
                    flex: 1,
                    height: 1,
                    background: "var(--mantine-color-default-border)",
                  }}
                />
                <Text size="xs" c="gray.6">
                  {items.length} {items.length === 1 ? "entry" : "entries"}
                </Text>
              </Group>
              <Stack gap="sm">
                {items.map((entry) => {
                  const { label: dateLabel, detail: dateDetail } = entry.watchedAt
                    ? relativeDate(entry.watchedAt)
                    : { label: "", detail: "" };

                  return (
                    <Paper
                      key={entry.id}
                      p="sm"
                      radius="lg"
                      style={{
                        background: "var(--mantine-color-cineSphereDark-1)",
                        border: "1px solid var(--mantine-color-default-border)",
                        cursor: "default",
                      }}
                    >
                      <Group gap="sm" align="flex-start" wrap="nowrap">
                        {/* Poster with hover scale */}
                        <Box
                          style={{
                            flexShrink: 0,
                            borderRadius: 8,
                            overflow: "hidden",
                            width: 52,
                            height: 78,
                          }}
                        >
                          <Image
                            src={tmdbImage.poster(entry.movie.posterPath, "w92") ?? ""}
                            alt={entry.movie.title}
                            w={52}
                            h={78}
                            fit="cover"
                            fallbackSrc="/placeholder-poster.svg"
                          />
                        </Box>

                        {/* Details */}
                        <Box style={{ flex: 1, minWidth: 0 }}>
                          <Group justify="space-between" align="flex-start">
                            <Box style={{ minWidth: 0 }}>
                              <Text size="sm" fw={600} c="white" truncate>
                                {entry.movie.title}
                              </Text>
                              {entry.watchedAt && (
                                <Tooltip label={dateDetail} withArrow>
                                  <Group gap={4} mt={2} style={{ cursor: "help" }}>
                                    <Clock size={10} color="var(--mantine-color-violet-5)" />
                                    <Text size="xs" c="violet.5" fw={500}>
                                      {dateLabel}
                                    </Text>
                                  </Group>
                                </Tooltip>
                              )}
                            </Box>
                            <ActionIcon
                              variant="subtle"
                              color="gray.6"
                              size="sm"
                              onClick={() => handleDelete(entry.movie.id)}
                            >
                              <Trash2 size={14} />
                            </ActionIcon>
                          </Group>

                          {/* Rating + note row */}
                          <Group gap="sm" mt={6} align="center">
                            {entry.rating ? (
                              <Group gap={2}>
                                {Array.from({ length: 5 }, (_, i) => (
                                  <Star
                                    key={i}
                                    size={13}
                                    fill={
                                      i < entry.rating!
                                        ? "var(--mantine-color-yellow-6)"
                                        : "none"
                                    }
                                    color={
                                      i < entry.rating!
                                        ? "var(--mantine-color-yellow-6)"
                                        : "var(--mantine-color-gray-6)"
                                    }
                                  />
                                ))}
                              </Group>
                            ) : (
                              <Text size="xs" c="gray.6" fs="italic">
                                Unrated
                              </Text>
                            )}
                          </Group>

                          {entry.review && (
                            <Text
                              size="xs"
                              c="gray.5"
                              mt={4}
                              lineClamp={2}
                              style={{
                                fontStyle: entry.review ? "normal" : "italic",
                              }}
                            >
                              &ldquo;{entry.review}&rdquo;
                            </Text>
                          )}
                        </Box>
                      </Group>
                    </Paper>
                  );
                })}
              </Stack>
            </Box>
          ))}
        </Box>
      )}

      {/* FAB - Add to Diary */}
      <Box
        style={{
          position: "fixed",
          bottom: 80,
          right: 16,
          zIndex: 50,
        }}
      >
        <Button
          variant="gradient"
          gradient={{ from: "violet", to: "pink", deg: 135 }}
          radius="xl"
          size="md"
          leftSection={<Plus size={18} />}
          onClick={open}
          style={{
            boxShadow: "0 4px 20px rgba(124,58,237,0.4)",
          }}
        >
          Add to Diary
        </Button>
      </Box>

      <AddMovieModal opened={opened} onClose={close} onAdded={handleAdded} />
    </Box>
  );
}
