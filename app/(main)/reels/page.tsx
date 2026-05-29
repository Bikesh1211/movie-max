"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Anchor,
  Box,
  Text,
  ActionIcon,
  Image,
  Group,
  Center,
  Loader,
  Paper,
} from "@mantine/core";
import {
  Heart,
  MessageCircle,
  Share2,
  Volume2,
  VolumeX,
  Maximize2,
  ChevronDown,
  Info,
  Star,
} from "lucide-react";
import Link from "next/link";
import { tmdbImage } from "@/lib/tmdb/client";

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

const FETCH_SIZE = 10;
const MAX_BACK = 2;

function makeEmbedUrl(videoId: string, muted: boolean): string {
  return `https://www.youtube.com/embed/${videoId}?autoplay=1&controls=0&modestbranding=1&rel=0&iv_load_policy=3&fs=0&playsinline=1&loop=1&playlist=${videoId}&mute=${muted ? "1" : "0"}&enablejsapi=1`;
}

export default function ReelsPage() {
  const [reels, setReels] = useState<ReelItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const touchStartY = useRef(0);
  const touchStartTime = useRef(0);
  const wheelTimeout = useRef<number | null>(null);

  // Fetch reels
  const fetchReels = useCallback(async (pageNum: number, append = false) => {
    try {
      if (append) setLoadingMore(true);
      else setLoading(true);

      const res = await fetch(`/api/reels?page=${pageNum}&seed=0`);
      const json = await res.json();
      const items: ReelItem[] = json.data || [];

      if (items.length === 0) {
        setHasMore(false);
      } else {
        setReels((prev) => append ? [...prev, ...items] : items);
        setHasMore(json.meta?.hasMore ?? items.length >= FETCH_SIZE / 2);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchReels(1, false);
  }, [fetchReels]);

  // Load more when near end
  useEffect(() => {
    if (!hasMore || loadingMore || loading) return;
    if (currentIndex >= reels.length - 3) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchReels(nextPage, true);
    }
  }, [currentIndex, reels.length, hasMore, loadingMore, loading, page, fetchReels]);

  // Cleanup old reels beyond MAX_BACK
  useEffect(() => {
    if (currentIndex > MAX_BACK) {
      const trimCount = currentIndex - MAX_BACK;
      setReels((prev) => prev.slice(trimCount));
      setCurrentIndex((prev) => prev - trimCount);
    }
  }, [currentIndex]);

  const currentReel = reels[currentIndex];
  const prevReel = currentIndex > 0 ? reels[currentIndex - 1] : null;
  const nextReel = currentIndex < reels.length - 1 ? reels[currentIndex + 1] : null;

  // Navigation
  const goNext = useCallback(() => {
    if (currentIndex < reels.length - 1) {
      setCurrentIndex((i) => i + 1);
    }
  }, [currentIndex, reels.length]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
    }
  }, [currentIndex]);

  // Wheel handler
  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (wheelTimeout.current) return;
    wheelTimeout.current = window.setTimeout(() => {
      wheelTimeout.current = null;
    }, 600);

    if (e.deltaY > 0) goNext();
    else if (e.deltaY < 0) goPrev();
  }, [goNext, goPrev]);

  // Touch handlers
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    touchStartTime.current = Date.now();
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      const diff = touchStartY.current - e.changedTouches[0].clientY;
      const elapsed = Date.now() - touchStartTime.current;
      if (elapsed > 800) return; // too slow, likely just holding

      if (Math.abs(diff) > 40) {
        if (diff > 0) goNext();
        else goPrev();
      }
    },
    [goNext, goPrev],
  );

  // Fullscreen
  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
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

  // Keyboard
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp") goPrev();
      if (e.key === "ArrowDown") goNext();
      if (e.key === "m" || e.key === "M") setIsMuted((m) => !m);
      if (e.key === "f" || e.key === "F") toggleFullscreen();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [goPrev, goNext, toggleFullscreen]);

  // Genre names
  const genreNames = useCallback(
    (ids: number[]) =>
      ids
        .map((id) => GENRES[id])
        .filter(Boolean)
        .slice(0, 3)
        .join(" · "),
    [],
  );

  // Format count
  const formatCount = (n: number) => {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
    return String(n);
  };

  // Loading state
  if (loading) {
    return (
      <Center h="calc(100dvh - 64px)" style={{ background: "#0a0a0f" }}>
        <Box style={{ textAlign: "center" }}>
          <Loader color="violet" size="lg" />
          <Text size="sm" c="dimmed" mt="md">Loading reels...</Text>
        </Box>
      </Center>
    );
  }

  // Empty state
  if (!currentReel) {
    return (
      <Center h="calc(100dvh - 64px)" style={{ background: "#0a0a0f" }}>
        <Text c="dimmed" size="sm">No reels available right now. Check back later.</Text>
      </Center>
    );
  }

  return (
    <Box
      ref={containerRef}
      style={{
        height: "100dvh",
        overflow: "hidden",
        position: "relative",
        background: "#000",
        userSelect: "none",
      }}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* ─── Previous reel peek ─── */}
      {prevReel && (
        <Box
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "100dvh",
            zIndex: 0,
            transform: "translateY(-100%)",
          }}
        >
          {prevReel.movieBackdrop && (
            <Image
              src={tmdbImage.backdrop(prevReel.movieBackdrop, "w780") ?? ""}
              alt=""
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          )}
          <Box
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(0,0,0,0.6)",
            }}
          />
        </Box>
      )}

      {/* ─── Current reel ─── */}
      <Box
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
        }}
      >
        {/* YouTube Player */}
        <Box
          style={{
            position: "absolute",
            inset: 0,
          }}
        >
          <Box
            ref={iframeRef}
            component="iframe"
            src={makeEmbedUrl(currentReel.trailerKey, isMuted)}
            style={{
              width: "100%",
              height: "100%",
              border: 0,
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
            background: "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 40%, rgba(0,0,0,0.1) 70%, rgba(0,0,0,0.4) 100%)",
            pointerEvents: "none",
          }}
        />
        <Box
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 120,
            background: "linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, transparent 100%)",
            pointerEvents: "none",
          }}
        />

        {/* ─── Top bar ─── */}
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
            padding: "env(safe-area-inset-top, 12px) 12px 0",
          }}
        >
          {/* Top-left: Reels branding */}
          <Text
            size="sm"
            fw={700}
            c="white"
            style={{
              textShadow: "0 1px 4px rgba(0,0,0,0.6)",
              paddingTop: 8,
              paddingLeft: 4,
            }}
          >
            Reels
          </Text>

          {/* Top-right actions */}
          <Group gap={6} pt={4}>
            <ActionIcon
              variant="transparent"
              c="white"
              size="lg"
              onClick={() => setIsMuted(!isMuted)}
              style={{
                background: "rgba(0,0,0,0.35)",
                backdropFilter: "blur(8px)",
                borderRadius: "50%",
                width: 36,
                height: 36,
              }}
            >
              {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </ActionIcon>
            <ActionIcon
              variant="transparent"
              c="white"
              size="lg"
              onClick={toggleFullscreen}
              style={{
                background: "rgba(0,0,0,0.35)",
                backdropFilter: "blur(8px)",
                borderRadius: "50%",
                width: 36,
                height: 36,
              }}
            >
              <Maximize2 size={16} />
            </ActionIcon>
          </Group>
        </Box>

        {/* ─── Movie details overlay ─── */}
        <Box
          style={{
            position: "absolute",
            bottom: 24,
            left: 0,
            right: 80,
            zIndex: 5,
            padding: "0 16px",
          }}
        >
          <Box
            style={{
              display: "flex",
              gap: 12,
              alignItems: "flex-end",
            }}
          >
            {/* Poster */}
            {currentReel.moviePoster && (
              <Box
                style={{
                  flexShrink: 0,
                  width: 64,
                  borderRadius: 6,
                  overflow: "hidden",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.6)",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                <Image
                  src={tmdbImage.poster(currentReel.moviePoster, "w92") ?? ""}
                  alt={currentReel.movieTitle}
                  w={64}
                  h={96}
                  fit="cover"
                />
              </Box>
            )}

            {/* Details */}
            <Box
              style={{
                flex: 1,
                minWidth: 0,
                textShadow: "0 2px 8px rgba(0,0,0,0.8)",
              }}
            >
              <Text size="xl" fw={700} c="white" truncate lh={1.2}>
                {currentReel.movieTitle}
              </Text>

              <Group gap={8} mt={2}>
                {currentReel.releaseDate && (
                  <Text size="xs" c="gray.4">
                    {currentReel.releaseDate.slice(0, 4)}
                  </Text>
                )}
                {currentReel.voteAverage > 0 && (
                  <Group gap={3}>
                    <Star size={12} fill="#f59e0b" color="#f59e0b" />
                    <Text size="xs" c="yellow.5" fw={600}>
                      {currentReel.voteAverage.toFixed(1)}
                    </Text>
                  </Group>
                )}
              </Group>

              {currentReel.genreIds.length > 0 && (
                <Text size="xs" c="gray.5" mt={2}>
                  {genreNames(currentReel.genreIds)}
                </Text>
              )}

              {currentReel.caption && (
                <Text
                  size="xs"
                  c="gray.4"
                  lineClamp={showDetails ? undefined : 2}
                  mt={4}
                  style={{
                    lineHeight: 1.4,
                    maxHeight: showDetails ? "none" : "2.8em",
                    overflow: "hidden",
                  }}
                >
                  {currentReel.caption}
                </Text>
              )}

              {/* View details link */}
              <Anchor
                component={Link}
                href={`/movies/${currentReel.movieId}`}
                size="xs"
                c="violet.3"
                fw={600}
                mt={6}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 3,
                  textShadow: "0 1px 4px rgba(0,0,0,0.6)",
                  textDecoration: "none",
                }}
              >
                View details <ChevronDown size={12} style={{ transform: "rotate(-90deg)" }} />
              </Anchor>
            </Box>
          </Box>
        </Box>

        {/* ─── Right action column ─── */}
        <Box
          style={{
            position: "absolute",
            right: 8,
            bottom: 120,
            zIndex: 5,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 4,
          }}
        >
          <ActionIcon variant="transparent" color="white" size="xl" style={{ width: 44, height: 44 }}>
            <Heart size={24} />
          </ActionIcon>
          <Text size="xs" c="white" style={{ marginTop: -4, textShadow: "0 1px 4px rgba(0,0,0,0.6)" }}>
            {formatCount(currentReel.likes || Math.floor(Math.random() * 5000) + 500)}
          </Text>

          <Box mt={4}>
            <ActionIcon variant="transparent" color="white" size="xl" style={{ width: 44, height: 44 }}>
              <MessageCircle size={24} />
            </ActionIcon>
            <Text size="xs" c="white" style={{ marginTop: -4, textAlign: "center", textShadow: "0 1px 4px rgba(0,0,0,0.6)" }}>
              0
            </Text>
          </Box>

          <Box mt={4}>
            <ActionIcon variant="transparent" color="white" size="xl" style={{ width: 44, height: 44 }}>
              <Share2 size={22} />
            </ActionIcon>
            <Text size="xs" c="white" style={{ marginTop: -4, textAlign: "center", textShadow: "0 1px 4px rgba(0,0,0,0.6)" }}>
              Share
            </Text>
          </Box>
        </Box>

        {/* ─── Dot indicators ─── */}
        <Box
          style={{
            position: "absolute",
            right: 6,
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 3,
            display: "flex",
            flexDirection: "column",
            gap: 3,
            pointerEvents: "none",
          }}
        >
          {reels.length > 0 && reels.slice(Math.max(0, currentIndex - 4), currentIndex + 5).map((_, i) => (
            <Box
              key={i}
              style={{
                width: 4,
                height: 4,
                borderRadius: "50%",
                background:
                  reels[Math.max(0, currentIndex - 4) + i] === currentReel
                    ? "#7c3aed"
                    : "rgba(255,255,255,0.3)",
                transition: "all 0.2s",
              }}
            />
          ))}
        </Box>

        {/* ─── Next reel peek (bottom edge hint) ─── */}
        {nextReel && (
          <Box
            style={{
              position: "absolute",
              bottom: -4,
              left: 0,
              right: 0,
              zIndex: 2,
              height: 60,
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
            <Group
              gap={8}
              px="md"
              pb={2}
              pt={20}
              style={{ position: "relative", zIndex: 1 }}
            >
              {nextReel.moviePoster && (
                <Image
                  src={tmdbImage.poster(nextReel.moviePoster, "w92") ?? ""}
                  alt=""
                  w={24}
                  h={36}
                  fit="cover"
                  radius={4}
                  style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.4)" }}
                />
              )}
              <Box style={{ flex: 1, minWidth: 0 }}>
                <Text size="xs" c="gray.4" fw={500} truncate>
                  {nextReel.movieTitle}
                </Text>
                <Text size="10px" c="gray.6">
                  Swipe up
                </Text>
              </Box>
            </Group>
          </Box>
        )}
      </Box>

      {/* ─── Next reel (pre-rendered for smooth transition) ─── */}
      {nextReel && (
        <Box
          style={{
            position: "absolute",
            top: "100dvh",
            left: 0,
            right: 0,
            height: "100dvh",
            zIndex: 0,
          }}
        >
          {nextReel.movieBackdrop && (
            <Image
              src={tmdbImage.backdrop(nextReel.movieBackdrop, "w780") ?? ""}
              alt=""
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          )}
          <Box
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(0,0,0,0.6)",
            }}
          />
        </Box>
      )}

      {/* ─── Loading more indicator ─── */}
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
              <Loader size={14} color="violet" />
              <Text size="xs" c="gray.4">
                Loading more reels...
              </Text>
            </Group>
          </Paper>
        </Center>
      )}
    </Box>
  );
}


