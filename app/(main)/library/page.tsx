"use client";

import { useEffect, useState } from "react";
import { Box, Grid, Image, Paper, Tabs, Text, Title } from "@mantine/core";
import { Bookmark, Calendar, FolderHeart } from "lucide-react";

import { EmptyState } from "@/components/ui/EmptyState";
import { tmdbImage } from "@/lib/tmdb/client";

interface WatchlistItem {
  id: number;
  movie: { title: string; posterPath: string | null; releaseDate: string } | null;
}

interface DiaryEntry {
  id: number;
}

export default function LibraryPage() {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [diary, setDiary] = useState<DiaryEntry[]>([]);
  const [loading, setLoading] = useState({ watchlist: true, diary: true });

  useEffect(() => {
    fetch("/api/watchlist")
      .then((r) => r.json())
      .then((json) => { setWatchlist(json.data || []); setLoading((l) => ({ ...l, watchlist: false })); })
      .catch(() => setLoading((l) => ({ ...l, watchlist: false })));
  }, []);

  useEffect(() => {
    fetch("/api/diary")
      .then((r) => r.json())
      .then((json) => { setDiary(json.data || []); setLoading((l) => ({ ...l, diary: false })); })
      .catch(() => setLoading((l) => ({ ...l, diary: false })));
  }, []);

  return (
    <Box maw={960} mx="auto" py="md" px="md">
      <Title order={2} mb="lg" style={{ fontFamily: "var(--font-display)" }}>
        My Library
      </Title>

      <Tabs defaultValue="watchlist">
        <Tabs.List grow mb="lg">
          <Tabs.Tab value="watchlist" leftSection={<Bookmark size={16} />}>Watchlist</Tabs.Tab>
          <Tabs.Tab value="diary" leftSection={<Calendar size={16} />}>Diary</Tabs.Tab>
          <Tabs.Tab value="collections" leftSection={<FolderHeart size={16} />}>Collections</Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="watchlist">
          {loading.watchlist ? (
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
          {loading.diary ? (
            <Text c="dimmed">Loading...</Text>
          ) : diary.length > 0 ? (
            <Text size="sm" c="dimmed">{diary.length} diary entries</Text>
          ) : (
            <EmptyState icon={Calendar} title="Your diary is empty" message="Movies you log as watched will appear here." actionLabel="Browse Movies" actionHref="/movies" />
          )}
        </Tabs.Panel>

        <Tabs.Panel value="collections">
          <EmptyState icon={FolderHeart} title="No collections yet" message="Create themed collections to organize your saved movies." />
        </Tabs.Panel>
      </Tabs>
    </Box>
  );
}
