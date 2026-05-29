"use client";

import { useState, useCallback, useRef } from "react";
import { Box, Text, ActionIcon, Collapse, Group } from "@mantine/core";
import { ChevronDown, ChevronUp, Film } from "lucide-react";
import { MovieSearchInput } from "@/components/reels/MovieSearchInput";
import { RecommendationsList } from "@/components/reels/RecommendationsList";
import { TrailerFeedPlayer, type QueueItem } from "@/components/reels/TrailerFeedPlayer";
import type { TMDBMovieListItem } from "@/lib/tmdb/types";

const BLACKLIST_DURATION = 20 * 60 * 1000;

interface DiscoveryPanelProps {
  onPlayReel?: (movie: {
    id: number;
    title: string;
    poster_path: string | null;
    backdrop_path: string | null;
    overview: string | null;
    vote_average: number;
    release_date: string | null;
    genre_ids: number[];
  }, trailerKey: string) => void;
}

export function DiscoveryPanel({ onPlayReel }: DiscoveryPanelProps) {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [topCollapsed, setTopCollapsed] = useState(false);
  const blacklistRef = useRef<Map<number, number>>(new Map());

  const addToQueue = useCallback(
    (movie: TMDBMovieListItem, trailerKey: string) => {
      const expiry = blacklistRef.current.get(movie.id);
      if (expiry && Date.now() < expiry) return;

      blacklistRef.current.set(movie.id, Date.now() + BLACKLIST_DURATION);

      const item: QueueItem = {
        movieId: movie.id,
        title: movie.title,
        trailerKey,
        posterPath: movie.poster_path,
        backdropPath: movie.backdrop_path,
        voteAverage: movie.vote_average || 0,
        releaseDate: movie.release_date || null,
      };

      setQueue((prev) => {
        if (prev.some((q) => q.movieId === item.movieId)) return prev;
        return [...prev, item];
      });
    },
    [],
  );

  const handlePlayTrailer = useCallback(
    async (movie: TMDBMovieListItem) => {
      try {
        const res = await fetch(`/api/movies/${movie.id}`);
        const json = await res.json();
        const videos = json?.data?.videos || [];
        const trailer = videos.find(
          (v: { site: string; type: string; key: string }) =>
            v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser"),
        );
        if (trailer?.key) {
          addToQueue(movie, trailer.key);
        }
      } catch {
        // silent
      }
    },
    [addToQueue],
  );

  const fetchTrailerForMovie = useCallback(
    async (movie: TMDBMovieListItem) => {
      const res = await fetch(`/api/movies/${movie.id}`);
      const json = await res.json();
      const videos = json?.data?.videos || [];
      const trailer = videos.find(
        (v: { site: string; type: string; key: string }) =>
          v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser"),
      );
      return trailer?.key || null;
    },
    [],
  );

  // Enqueue from search
  const handleSelectMovie = useCallback(
    async (movie: TMDBMovieListItem) => {
      const trailerKey = await fetchTrailerForMovie(movie);
      if (trailerKey) {
        addToQueue(movie, trailerKey);
        onPlayReel?.(movie, trailerKey);
      }
    },
    [addToQueue, fetchTrailerForMovie, onPlayReel],
  );

  // Enqueue from recommendations
  const handlePlayRecommendation = useCallback(
    async (movie: TMDBMovieListItem) => {
      const trailerKey = await fetchTrailerForMovie(movie);
      if (trailerKey) {
        addToQueue(movie, trailerKey);
        onPlayReel?.(movie, trailerKey);
      }
    },
    [addToQueue, fetchTrailerForMovie, onPlayReel],
  );

  const handleEnded = useCallback(() => {
    if (currentIndex < queue.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      // Queue exhausted - maybe show idle state
    }
  }, [currentIndex, queue.length]);

  const handleSkip = useCallback((index: number) => {
    if (index >= 0 && index < queue.length) {
      setCurrentIndex(index);
    }
  }, [queue.length]);

  return (
    <Box
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "var(--mantine-color-cineSphereDark-0)",
      }}
    >
      {/* Header */}
      <Box
        px="md"
        pt="sm"
        pb={8}
        style={{
          borderBottom: "1px solid var(--mantine-color-default-border)",
        }}
      >
        <Group justify="space-between" mb="xs">
          <Group gap={6}>
            <Film size={16} />
            <Text size="sm" fw={600}>
              Discover
            </Text>
          </Group>
        </Group>
        <MovieSearchInput onSelectMovie={handleSelectMovie} />
      </Box>

      {/* Top section: Recommendations (collapsible) */}
      <Box px="md" pt="sm">
        <Box
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            cursor: "pointer",
          }}
          onClick={() => setTopCollapsed(!topCollapsed)}
        >
          <Text size="xs" c="dimmed" fw={500}>
            {topCollapsed ? "Show recommendations" : "Recommendations"}
          </Text>
          <ActionIcon variant="subtle" color="gray" size="sm">
            {topCollapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
          </ActionIcon>
        </Box>
        <Collapse expanded={!topCollapsed}>
          <Box mt={4} mb="sm">
            <RecommendationsList onPlayTrailer={handlePlayRecommendation} />
          </Box>
        </Collapse>
      </Box>

      {/* Bottom section: Trailer feed (takes remaining space) */}
      <Box
        px="md"
        pb="md"
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          minHeight: 200,
        }}
      >
        <Text size="xs" c="dimmed" fw={500} mb={6}>
          Trailer Feed
        </Text>
        <TrailerFeedPlayer
          queue={queue}
          currentIndex={currentIndex}
          isMuted={isMuted}
          onToggleMute={() => setIsMuted((m) => !m)}
          onEnded={handleEnded}
          onSkip={handleSkip}
        />
      </Box>
    </Box>
  );
}
