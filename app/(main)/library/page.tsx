"use client";

import { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import {
  Box,
  Grid,
  Group,
  Image,
  Paper,
  Tabs,
  Text,
  Title,
  Button,
  Stack,
  Loader,
  ActionIcon,
  Tooltip,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  Bookmark,
  Calendar,
  FolderHeart,
  BookMarked,
  Flame,
  Plus,
  Star,
  Clock,
  Trash2,
  Eye,
  Film,
} from "lucide-react";

import { EmptyState } from "@/components/ui/EmptyState";
import { tmdbImage } from "@/lib/tmdb/client";
import { AddMovieModal } from "@/components/diary/AddMovieModal";
import { useAuth } from "@clerk/nextjs";

interface WatchlistItem {
  id: string;
  status: string;
  rating: number | null;
  movie: {
    id: number;
    title: string;
    posterPath: string | null;
    releaseDate: string | null;
    voteAverage: number | null;
  };
}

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

export default function LibraryPage() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const { isSignedIn } = useAuth();

  const [activeTab, setActiveTab] = useState(tabParam === "diary" ? "diary" : "watchlist");

  useEffect(() => {
    if (tabParam === "diary") setActiveTab("diary");
  }, [tabParam]);

  // Watchlist state
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [watchlistLoading, setWatchlistLoading] = useState(true);

  // Diary state
  const [diary, setDiary] = useState<DiaryEntry[]>([]);
  const [diaryLoading, setDiaryLoading] = useState(true);
  const [opened, { open, close }] = useDisclosure(false);

  useEffect(() => {
    fetch("/api/user-movies?status=plan_to_watch")
      .then((r) => r.json())
      .then((json) => { setWatchlist(json.data || []); setWatchlistLoading(false); })
      .catch(() => setWatchlistLoading(false));
  }, []);

  useEffect(() => {
    if (!isSignedIn) {
      setDiaryLoading(false);
      return;
    }
    fetch("/api/user-movies?status=watched")
      .then((r) => r.json())
      .then((json) => {
        setDiary(json.data || []);
        setDiaryLoading(false);
      })
      .catch(() => setDiaryLoading(false));
  }, [isSignedIn]);

  function handleDiaryAdded() {
    fetch("/api/user-movies?status=watched")
      .then((r) => r.json())
      .then((json) => setDiary(json.data || []));
  }

  async function handleDiaryDelete(movieId: number) {
    try {
      await fetch(`/api/user-movies/${movieId}`, { method: "DELETE" });
      setDiary((prev) => prev.filter((e) => e.movie.id !== movieId));
    } catch {
      // ignore
    }
  }

  const stats = useMemo(() => {
    const now = new Date();
    const thisMonth = diary.filter((e) => {
      if (!e.watchedAt) return false;
      return isSameMonthYear(e.watchedAt, now.toISOString());
    });
    const thisYear = diary.filter((e) => {
      if (!e.watchedAt) return false;
      return new Date(e.watchedAt).getFullYear() === now.getFullYear();
    });
    return {
      total: diary.length,
      thisMonth: thisMonth.length,
      thisYear: thisYear.length,
      streak: calcStreak(diary),
    };
  }, [diary]);

  const diaryGroups = useMemo(() => {
    const map = new Map<string, DiaryEntry[]>();
    for (const e of diary) {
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
  }, [diary]);

  return (
    <Box maw={960} mx="auto" py="md" px="md">
      <Title order={2} mb="lg" style={{ fontFamily: "var(--font-display)" }}>
        My Library
      </Title>

      <Tabs value={activeTab} onChange={(v) => setActiveTab(v ?? "watchlist")}>
        <Tabs.List grow mb="lg">
          <Tabs.Tab value="watchlist" leftSection={<Bookmark size={16} />}>Watchlist</Tabs.Tab>
          <Tabs.Tab value="diary" leftSection={<Calendar size={16} />}>Diary</Tabs.Tab>
          <Tabs.Tab value="collections" leftSection={<FolderHeart size={16} />}>Collections</Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="watchlist">
          {watchlistLoading ? (
            <Text c="dimmed">Loading...</Text>
          ) : watchlist.length > 0 ? (
            <>
              <Box mb="md"><Text size="sm" c="dimmed">{watchlist.length} movies</Text></Box>
              <Grid>
                {watchlist.map((item) => (
                  <Grid.Col key={item.id} span={{ base: 6, sm: 4, md: 3 }}>
                    <Paper radius="md" style={{ overflow: "hidden" }}>
                      <Image
                        src={tmdbImage.poster(item.movie?.posterPath ?? null, "w342") ?? ""}
                        alt={item.movie?.title ?? ""}
                        height={240}
                        fit="cover"
                      />
                      <Box p="xs">
                        <Text fw={500} size="sm" lineClamp={1}>{item.movie?.title}</Text>
                        <Text size="xs" c="dimmed">{item.movie?.releaseDate?.slice(0, 4) || "—"}</Text>
                      </Box>
                    </Paper>
                  </Grid.Col>
                ))}
              </Grid>
            </>
          ) : (
            <EmptyState icon={Bookmark} title="Your watchlist is empty" message="Save movies to watch later." actionLabel="Discover Movies" actionHref="/movies" />
          )}
        </Tabs.Panel>

        <Tabs.Panel value="diary">
          {diaryLoading ? (
            <Box p="xl" ta="center"><Loader /></Box>
          ) : (
            <>
              {/* Stats bar */}
              <Box mb="md">
                <Paper
                  p="md"
                  radius="lg"
                  style={{
                    background: "var(--mantine-color-cineSphereDark-1)",
                    border: "1px solid var(--mantine-color-default-border)",
                  }}
                >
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
                      <Text size="28px" fw={700} c="white">{stats.total}</Text>
                      <Text size="xs" c="gray.5">All time</Text>
                    </Box>
                    <Box ta="center">
                      <Text size="28px" fw={700} c="white">{stats.thisMonth}</Text>
                      <Text size="xs" c="gray.5">This month</Text>
                    </Box>
                    <Box ta="center">
                      <Group gap={4} justify="center">
                        <Flame
                          size={18}
                          color={stats.streak > 0 ? "var(--mantine-color-orange-6)" : "var(--mantine-color-gray-6)"}
                          fill={stats.streak > 0 ? "var(--mantine-color-orange-6)" : "none"}
                        />
                        <Text size="28px" fw={700} c="white">{stats.streak}</Text>
                      </Group>
                      <Text size="xs" c="gray.5">Day streak</Text>
                    </Box>
                  </Group>
                </Paper>
              </Box>

              {/* Timeline */}
              {diaryGroups.length === 0 ? (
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
                  <Text size="md" fw={600} c="gray.4">Your diary is empty</Text>
                  <Text size="sm" c="dimmed" mt={4}>Start tracking the movies you watch</Text>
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
              ) : (
                <Box pb="xl">
                  {diaryGroups.map(([label, items]) => (
                    <Box key={label} mb="md">
                      <Group gap={8} mb="sm">
                        <Text size="xs" fw={700} c="gray.5" style={{ letterSpacing: 0.5 }} tt="uppercase">
                          {label}
                        </Text>
                        <Box style={{ flex: 1, height: 1, background: "var(--mantine-color-default-border)" }} />
                        <Text size="xs" c="gray.6">{items.length} {items.length === 1 ? "entry" : "entries"}</Text>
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
                                <Box style={{ flexShrink: 0, borderRadius: 8, overflow: "hidden", width: 52, height: 78 }}>
                                  <Image
                                    src={tmdbImage.poster(entry.movie.posterPath, "w92") ?? ""}
                                    alt={entry.movie.title}
                                    w={52}
                                    h={78}
                                    fit="cover"
                                    fallbackSrc="/placeholder-poster.svg"
                                  />
                                </Box>

                                <Box style={{ flex: 1, minWidth: 0 }}>
                                  <Group justify="space-between" align="flex-start">
                                    <Box style={{ minWidth: 0 }}>
                                      <Text size="sm" fw={600} c="white" truncate>{entry.movie.title}</Text>
                                      {entry.watchedAt && (
                                        <Tooltip label={dateDetail} withArrow>
                                          <Group gap={4} mt={2} style={{ cursor: "help" }}>
                                            <Clock size={10} color="var(--mantine-color-violet-5)" />
                                            <Text size="xs" c="violet.5" fw={500}>{dateLabel}</Text>
                                          </Group>
                                        </Tooltip>
                                      )}
                                    </Box>
                                    <ActionIcon variant="subtle" color="gray.6" size="sm" onClick={() => handleDiaryDelete(entry.movie.id)}>
                                      <Trash2 size={14} />
                                    </ActionIcon>
                                  </Group>

                                  <Group gap="sm" mt={6} align="center">
                                    {entry.rating ? (
                                      <Group gap={2}>
                                        {Array.from({ length: 5 }, (_, i) => (
                                          <Star
                                            key={i}
                                            size={13}
                                            fill={i < entry.rating! ? "var(--mantine-color-yellow-6)" : "none"}
                                            color={i < entry.rating! ? "var(--mantine-color-yellow-6)" : "var(--mantine-color-gray-6)"}
                                          />
                                        ))}
                                      </Group>
                                    ) : (
                                      <Text size="xs" c="gray.6" fs="italic">Unrated</Text>
                                    )}
                                  </Group>

                                  {entry.review && (
                                    <Text size="xs" c="gray.5" mt={4} lineClamp={2}>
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
              <Box style={{ position: "fixed", bottom: 80, right: 16, zIndex: 50 }}>
                <Button
                  variant="gradient"
                  gradient={{ from: "violet", to: "pink", deg: 135 }}
                  radius="xl"
                  size="md"
                  leftSection={<Plus size={18} />}
                  onClick={open}
                  style={{ boxShadow: "0 4px 20px rgba(124,58,237,0.4)" }}
                >
                  Add to Diary
                </Button>
              </Box>

              <AddMovieModal opened={opened} onClose={close} onAdded={handleDiaryAdded} />
            </>
          )}
        </Tabs.Panel>

        <Tabs.Panel value="collections">
          <EmptyState icon={FolderHeart} title="No collections yet" message="Create themed collections to organize your saved movies." />
        </Tabs.Panel>
      </Tabs>
    </Box>
  );
}
