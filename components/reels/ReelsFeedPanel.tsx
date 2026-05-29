"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  Box,
  Text,
  ActionIcon,
  Image,
  Group,
  Center,
  Loader,
  Paper,
  Anchor,
} from "@mantine/core";
import { Volume2, VolumeX, Maximize2, ChevronDown, Star, Info } from "lucide-react";
import Link from "next/link";
import { tmdbImage } from "@/lib/tmdb/client";
import { ReelActions } from "@/components/reels/ReelActions";
import { CommentsSheet } from "@/components/shared/CommentsSheet";

const GENRES: Record<number, string> = {
  28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy",
  80: "Crime", 99: "Documentary", 18: "Drama", 10751: "Family",
  14: "Fantasy", 36: "History", 27: "Horror", 10402: "Music",
  9648: "Mystery", 10749: "Romance", 878: "Sci-Fi", 10770: "TV Movie",
  53: "Thriller", 10752: "War", 37: "Western",
};

interface ReelItem {
  id: string;
  trailerKey: string;
  trailerName: string | null;
  movieId: number;
  movieTitle: string;
  moviePoster: string | null;
  movieBackdrop: string | null;
  caption: string | null;
  voteAverage: number;
  releaseDate: string | null;
  genreIds: number[];
  likes: number;
}

interface ReelsFeedPanelProps {
  reels: ReelItem[];
  currentIndex: number;
  onNext: () => void;
  onPrev: () => void;
  loading: boolean;
  loadingMore: boolean;
}

export function ReelsFeedPanel({
  reels,
  currentIndex,
  onNext,
  onPrev,
  loading,
  loadingMore,
}: ReelsFeedPanelProps) {
  const [isMuted, setIsMuted] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef(0);
  const touchStartTime = useRef(0);
  const wheelTimeout = useRef<number | null>(null);

  const currentReel = reels[currentIndex];
  const prevReel = currentIndex > 0 ? reels[currentIndex - 1] : null;
  const nextReel = currentIndex < reels.length - 1 ? reels[currentIndex + 1] : null;

  // Wheel handler with debounce
  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      if (wheelTimeout.current) return;
      wheelTimeout.current = window.setTimeout(() => {
        wheelTimeout.current = null;
      }, 600);
      if (e.deltaY > 0) onNext();
      else if (e.deltaY < 0) onPrev();
    },
    [onNext, onPrev],
  );

  // Touch handlers
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    touchStartTime.current = Date.now();
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      const diff = touchStartY.current - e.changedTouches[0].clientY;
      const elapsed = Date.now() - touchStartTime.current;
      if (elapsed > 800) return;
      if (Math.abs(diff) > 40) {
        if (diff > 0) onNext();
        else onPrev();
      }
    },
    [onNext, onPrev],
  );

  // Fullscreen
  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      playerContainerRef.current?.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  const genreNames = useCallback(
    (ids: number[]) =>
      ids
        .map((id) => GENRES[id])
        .filter(Boolean)
        .slice(0, 3)
        .join(" · "),
    [],
  );

  if (loading) {
    return (
      <Center h="100%" style={{ background: "#0a0a0f" }}>
        <Box style={{ textAlign: "center" }}>
          <Loader color="violet" size="lg" />
          <Text size="sm" c="dimmed" mt="md">Loading reels...</Text>
        </Box>
      </Center>
    );
  }

  if (!currentReel) {
    return (
      <Center h="100%" style={{ background: "#0a0a0f" }}>
        <Text c="dimmed" size="sm">No reels available.</Text>
      </Center>
    );
  }

  return (
    <Box
      ref={containerRef}
      style={{
        height: "100%",
        overflow: "hidden",
        position: "relative",
        background: "#000",
        userSelect: "none",
      }}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* YouTube Player (center-cropped) */}
      <Box
        ref={playerContainerRef}
        style={{
          position: "absolute",
          inset: 0,
          overflow: "hidden",
        }}
      >
        <Box
          ref={iframeRef}
          component="iframe"
          src={`https://www.youtube.com/embed/${currentReel.trailerKey}?autoplay=1&controls=0&modestbranding=1&rel=0&iv_load_policy=3&fs=0&playsinline=1&loop=1&playlist=${currentReel.trailerKey}&mute=${isMuted ? "1" : "0"}&enablejsapi=1`}
          style={{
            position: "absolute",
            top: "-50%",
            left: "-50%",
            width: "200%",
            height: "200%",
            border: 0,
            pointerEvents: "none",
          }}
          allow="autoplay; encrypted-media; accelerometer; gyroscope"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </Box>

      {/* Gradient overlays */}
      <Box
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 40%, rgba(0,0,0,0.1) 70%, rgba(0,0,0,0.4) 100%)",
          pointerEvents: "none",
        }}
      />
      <Box
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 80,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, transparent 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Top bar */}
      <Box
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 10,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          padding: "8px 12px",
        }}
      >
        <Text
          size="sm"
          fw={700}
          c="white"
          style={{ textShadow: "0 1px 4px rgba(0,0,0,0.6)" }}
        >
          Reels
        </Text>
        <Group gap={4}>
          <ActionIcon
            variant="transparent"
            c="white"
            size="md"
            onClick={() => setIsMuted(!isMuted)}
            style={{
              background: "rgba(0,0,0,0.35)",
              backdropFilter: "blur(8px)",
              borderRadius: "50%",
              width: 32,
              height: 32,
            }}
          >
            {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </ActionIcon>
          <ActionIcon
            variant="transparent"
            c="white"
            size="md"
            onClick={toggleFullscreen}
            style={{
              background: "rgba(0,0,0,0.35)",
              backdropFilter: "blur(8px)",
              borderRadius: "50%",
              width: 32,
              height: 32,
            }}
          >
            <Maximize2 size={14} />
          </ActionIcon>
        </Group>
      </Box>

      {/* Bottom: movie details + actions */}
      <Box
        style={{
          position: "absolute",
          bottom: 16,
          left: 0,
          right: 0,
          zIndex: 5,
          padding: "0 12px",
          display: "flex",
          alignItems: "flex-end",
          gap: 8,
        }}
      >
        {/* Movie details */}
        <Box style={{ flex: 1, minWidth: 0 }}>
          <Box
            style={{
              display: "flex",
              gap: 10,
              alignItems: "flex-end",
            }}
          >
            {currentReel.moviePoster && (
              <Box
                style={{
                  flexShrink: 0,
                  width: 52,
                  borderRadius: 6,
                  overflow: "hidden",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.6)",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                <Image
                  src={tmdbImage.poster(currentReel.moviePoster, "w92") ?? ""}
                  alt={currentReel.movieTitle}
                  w={52}
                  h={78}
                  fit="cover"
                />
              </Box>
            )}
            <Box style={{ flex: 1, minWidth: 0 }}>
              <Text
                size="sm"
                fw={700}
                c="white"
                truncate
                style={{ textShadow: "0 2px 8px rgba(0,0,0,0.8)" }}
              >
                {currentReel.movieTitle}
              </Text>
              <Group gap={6} mt={1}>
                {currentReel.releaseDate && (
                  <Text size="10px" c="gray.4">
                    {currentReel.releaseDate.slice(0, 4)}
                  </Text>
                )}
                {currentReel.voteAverage > 0 && (
                  <Group gap={2}>
                    <Star size={10} fill="#f59e0b" color="#f59e0b" />
                    <Text size="10px" c="yellow.5" fw={600}>
                      {currentReel.voteAverage.toFixed(1)}
                    </Text>
                  </Group>
                )}
              </Group>
              {currentReel.genreIds.length > 0 && (
                <Text size="10px" c="gray.5" mt={1}>
                  {genreNames(currentReel.genreIds)}
                </Text>
              )}
              <Anchor
                component={Link}
                href={`/movies/${currentReel.movieId}`}
                size="xs"
                c="violet.3"
                fw={600}
                mt={4}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 2,
                  textDecoration: "none",
                  textShadow: "0 1px 4px rgba(0,0,0,0.6)",
                }}
              >
                View details <ChevronDown size={10} style={{ transform: "rotate(-90deg)" }} />
              </Anchor>
            </Box>
          </Box>
        </Box>

        {/* Actions column */}
        <ReelActions
          movieId={currentReel.movieId}
          reelId={currentReel.id}
          movieTitle={currentReel.movieTitle}
          onComment={() => setCommentsOpen(true)}
          size="sm"
        />
      </Box>

      {/* Next peek */}
      {nextReel && (
        <Box
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 2,
            height: 40,
            pointerEvents: "none",
          }}
        >
          <Box
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 100%)",
            }}
          />
          <Group gap={6} px="sm" pb={2} pt={14} style={{ position: "relative", zIndex: 1 }}>
            {nextReel.moviePoster && (
              <Image
                src={tmdbImage.poster(nextReel.moviePoster, "w92") ?? ""}
                alt=""
                w={18}
                h={27}
                fit="cover"
                radius={3}
              />
            )}
            <Text size="10px" c="gray.4" truncate>
              {nextReel.movieTitle}
            </Text>
          </Group>
        </Box>
      )}

      {/* Loading more */}
      {loadingMore && (
        <Center
          style={{
            position: "absolute",
            bottom: 80,
            left: 0,
            right: 0,
            zIndex: 10,
          }}
        >
          <Paper
            px="md"
            py={4}
            radius="xl"
            style={{
              background: "rgba(0,0,0,0.6)",
              backdropFilter: "blur(12px)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <Group gap={6}>
              <Loader size={12} color="violet" />
              <Text size="xs" c="gray.4">Loading more...</Text>
            </Group>
          </Paper>
        </Center>
      )}

      {/* Comment sheet */}
      <CommentsSheet
        opened={commentsOpen}
        onClose={() => setCommentsOpen(false)}
        targetType="reel"
        targetId={currentReel.id}
      />
    </Box>
  );
}
