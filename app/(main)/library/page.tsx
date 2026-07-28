"use client";

import {
  Box,
  Group,
  Tabs,
  Text,
  Title,
} from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import {
  Bookmark,
  Download,
  Heart,
  History as HistoryIcon,
  Play,
  Star,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";

import { EmptyState } from "@/components/ui/EmptyState";
import { MediaGrid } from "@/components/ui/MediaGrid";
import { PosterCard } from "@/components/ui/PosterCard";
import { api } from "@/lib/queries/client";
import { useUserMovies } from "@/lib/queries/diary";
import {
  useContinueWatching,
  useRemoveWatchProgress,
} from "@/lib/queries/watch-progress";
import type { MediaCardItem } from "@/lib/media/card-item";
import {
  progressPercent,
  resumeHref,
  watchProgressMeta,
  type WatchProgressEntry,
} from "@/lib/watch-progress/types";

/** The shape `/api/user-movies` and `/api/user/favorites/movies` return. */
interface LibraryMovie {
  id: number;
  title: string;
  posterPath: string | null;
  releaseDate: string | null;
  voteAverage: number | null;
}

interface LibraryEntry {
  id: string;
  rating?: number | null;
  watchedAt?: string | null;
  movie: LibraryMovie;
}

interface FavoriteEntry {
  movie: LibraryMovie;
}

const TABS = [
  { value: "continue", label: "Continue Watching", icon: Play },
  { value: "watchlist", label: "Watchlist", icon: Bookmark },
  { value: "favorites", label: "Favorites", icon: Heart },
  { value: "history", label: "History", icon: HistoryIcon },
  { value: "ratings", label: "Ratings", icon: Star },
  { value: "downloads", label: "Downloads", icon: Download },
] as const;

type TabValue = (typeof TABS)[number]["value"];

function movieToCard(movie: LibraryMovie): MediaCardItem {
  return {
    id: movie.id,
    kind: "movie",
    title: movie.title,
    href: `/movies/${movie.id}`,
    posterPath: movie.posterPath,
    backdropPath: null,
    year: movie.releaseDate?.slice(0, 4) ?? null,
    rating: movie.voteAverage ?? null,
    overview: null,
    subtitle: null,
    genreIds: [],
  };
}

function resumeToCard(entry: WatchProgressEntry): MediaCardItem {
  return {
    id: entry.mediaId,
    kind: entry.mediaType,
    title: entry.title,
    href: resumeHref(entry),
    posterPath: entry.posterPath,
    backdropPath: entry.stillPath ?? entry.backdropPath,
    year: null,
    rating: null,
    overview: null,
    subtitle: null,
    genreIds: [],
  };
}

export default function LibraryPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requested = searchParams.get("tab");
  const activeTab: TabValue = TABS.some((tab) => tab.value === requested)
    ? (requested as TabValue)
    : "continue";

  const { entries: resumable, isLoading: resumeLoading } = useContinueWatching();
  const removeProgress = useRemoveWatchProgress();

  const { data: watchlist, isLoading: watchlistLoading } = useUserMovies(
    "plan_to_watch",
  ) as { data: LibraryEntry[] | undefined; isLoading: boolean };

  const { data: history, isLoading: historyLoading } = useUserMovies("watched") as {
    data: LibraryEntry[] | undefined;
    isLoading: boolean;
  };

  const { data: favorites, isLoading: favoritesLoading } = useQuery({
    queryKey: ["library", "favorites"],
    queryFn: () => api<{ data: FavoriteEntry[] }>("/api/user/favorites/movies"),
    select: (res) => res.data,
    staleTime: 60_000,
  });

  const rated = useMemo(
    () => (history ?? []).filter((entry) => typeof entry.rating === "number"),
    [history],
  );

  return (
    <Box component="main" px="var(--cine-gutter)" pt="clamp(24px, 4vh, 48px)" pb={96}>
      <Title order={1} style={{ fontFamily: "var(--font-display)" }}>
        My Library
      </Title>
      <Text c="dimmed" mt={8} size="lg">
        Everything you&rsquo;re watching, saving and coming back to.
      </Text>

      <Tabs
        value={activeTab}
        onChange={(value) => router.replace(`/library?tab=${value}`, { scroll: false })}
        mt="xl"
        variant="pills"
        radius="xl"
        keepMounted={false}
      >
        <Tabs.List style={{ gap: 8, flexWrap: "nowrap", overflowX: "auto" }} pb={8}>
          {TABS.map((tab) => (
            <Tabs.Tab
              key={tab.value}
              value={tab.value}
              leftSection={<tab.icon size={15} />}
              style={{ whiteSpace: "nowrap" }}
            >
              {tab.label}
            </Tabs.Tab>
          ))}
        </Tabs.List>

        <Box mt={36}>
          <Tabs.Panel value="continue">
            {!resumeLoading && resumable.length === 0 ? (
              <EmptyState
                icon={Play}
                title="Nothing in progress"
                message="Start a movie or an episode and it'll show up here so you can pick up where you left off."
                actionLabel="Browse Movies"
                actionHref="/movies"
              />
            ) : (
              <Box
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fill, minmax(var(--cine-still-width), 1fr))",
                  gap: "clamp(14px, 2vw, 28px)",
                }}
              >
                {resumable.map((entry) => (
                  <PosterCard
                    key={`${entry.mediaType}-${entry.mediaId}`}
                    item={resumeToCard(entry)}
                    shape="still"
                    stretch
                    progress={progressPercent(entry)}
                    meta={watchProgressMeta(entry)}
                    removeLabel="Remove from Continue Watching"
                    onRemove={() =>
                      removeProgress.mutate({
                        mediaType: entry.mediaType,
                        mediaId: entry.mediaId,
                      })
                    }
                  />
                ))}
              </Box>
            )}
          </Tabs.Panel>

          <Tabs.Panel value="watchlist">
            <LibrarySection
              items={(watchlist ?? []).map((entry) => movieToCard(entry.movie))}
              loading={watchlistLoading}
              emptyIcon={Bookmark}
              emptyTitle="Your watchlist is empty"
              emptyMessage="Save titles you want to get to later and they'll collect here."
            />
          </Tabs.Panel>

          <Tabs.Panel value="favorites">
            <LibrarySection
              items={(favorites ?? []).map((entry) => movieToCard(entry.movie))}
              loading={favoritesLoading}
              emptyIcon={Heart}
              emptyTitle="No favorites yet"
              emptyMessage="Tap the heart on anything you love to keep it close."
            />
          </Tabs.Panel>

          <Tabs.Panel value="history">
            <LibrarySection
              items={(history ?? []).map((entry) => movieToCard(entry.movie))}
              loading={historyLoading}
              emptyIcon={HistoryIcon}
              emptyTitle="Nothing watched yet"
              emptyMessage="Titles you finish will be logged here with the date you watched them."
            />
          </Tabs.Panel>

          <Tabs.Panel value="ratings">
            {!historyLoading && rated.length === 0 ? (
              <EmptyState
                icon={Star}
                title="No ratings yet"
                message="Rate what you watch to sharpen your recommendations."
                actionLabel="Browse Movies"
                actionHref="/movies"
              />
            ) : (
              <Box
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fill, minmax(var(--cine-poster-width), 1fr))",
                  gap: "clamp(14px, 2vw, 28px)",
                }}
              >
                {rated.map((entry) => (
                  <PosterCard
                    key={entry.id}
                    item={movieToCard(entry.movie)}
                    stretch
                    meta={`${"★".repeat(entry.rating ?? 0)}${"☆".repeat(5 - (entry.rating ?? 0))}`}
                  />
                ))}
              </Box>
            )}
          </Tabs.Panel>

          <Tabs.Panel value="downloads">
            <EmptyState
              icon={Download}
              title="Downloads aren't available yet"
              message="Offline viewing needs licensed playback, which this build streams from third-party sources instead. The shelf is ready for when it lands."
              actionLabel="Browse Movies"
              actionHref="/movies"
            />
          </Tabs.Panel>
        </Box>
      </Tabs>
    </Box>
  );
}

function LibrarySection({
  items,
  loading,
  emptyIcon,
  emptyTitle,
  emptyMessage,
}: {
  items: MediaCardItem[];
  loading: boolean;
  emptyIcon: typeof Bookmark;
  emptyTitle: string;
  emptyMessage: string;
}) {
  if (!loading && items.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        message={emptyMessage}
        actionLabel="Browse Movies"
        actionHref="/movies"
      />
    );
  }

  return (
    <>
      <Group mb="lg">
        <Text size="sm" c="dimmed">
          {items.length} {items.length === 1 ? "title" : "titles"}
        </Text>
      </Group>
      <MediaGrid items={items} loading={loading} />
    </>
  );
}
