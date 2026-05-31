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
  Badge,
} from "@mantine/core";
import {
  Maximize2,
  ChevronDown,
  Star,
  ChevronUp,
  Search,
} from "lucide-react";
import Link from "next/link";
import { tmdbImage } from "@/lib/tmdb/client";
import { ReelActions } from "@/components/reels/ReelActions";
import { CommentsSheet } from "@/components/shared/CommentsSheet";
import { loadYouTubeAPI } from "@/lib/youtube/player";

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
  onSkip?: () => void;
  loading: boolean;
  loadingMore: boolean;
  onSearch?: () => void;
}

export function ReelsFeedPanel({
  reels,
  currentIndex,
  onNext,
  onPrev,
  onSkip,
  loading,
  loadingMore,
  onSearch,
}: ReelsFeedPanelProps) {
  const [isMuted, setIsMuted] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [apiReady, setApiReady] = useState(false);

  const playerRef = useRef<YT.Player | null>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const ytMountRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef(0);
  const touchStartTime = useRef(0);
  const wheelTimeout = useRef<number | null>(null);

  const currentReel = reels[currentIndex];
  const prevReel = currentIndex > 0 ? reels[currentIndex - 1] : null;
  const nextReel = currentIndex < reels.length - 1 ? reels[currentIndex + 1] : null;

  // Load YouTube IFrame API
  useEffect(() => {
    loadYouTubeAPI().then(() => setApiReady(true)).catch(() => {});
  }, []);

  // Create / destroy YT.Player when reel changes
  useEffect(() => {
    if (!apiReady || !currentReel) return;
    const mount = ytMountRef.current;
    if (!mount) return;

    mount.innerHTML = "";

    const player = new YT.Player(mount, {
      videoId: currentReel.trailerKey,
      height: "100%",
      width: "100%",
      playerVars: {
        autoplay: 1,
        controls: 0,
        modestbranding: 1,
        rel: 0,
        iv_load_policy: 3,
        fs: 0,
        playsinline: 1,
        loop: 1,
        playlist: currentReel.trailerKey,
        mute: isMuted ? 1 : 0,
        origin: window.location.origin,
        widget_referrer: window.location.origin,
      },
      events: {
        onReady: (e: YT.PlayerEvent) => {
          e.target.playVideo();
        },
      },
    });

    playerRef.current = player;

    return () => {
      try { player.destroy(); } catch { /* already destroyed */ }
      playerRef.current = null;
    };
  }, [apiReady, currentReel?.trailerKey]);

  // Sync mute state to player
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    if (isMuted) player.mute();
    else player.unMute();
  }, [isMuted]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      try { playerRef.current?.destroy(); } catch { /* ignore */ }
      playerRef.current = null;
    };
  }, []);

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
          <Text size="sm" c="dimmed" mt="md">Loading trailers...</Text>
        </Box>
      </Center>
    );
  }

  if (!currentReel) {
    return (
      <Center h="100%" style={{ background: "#0a0a0f" }}>
        <Text c="dimmed" size="sm">No trailers available.</Text>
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
      {/* Fade transition keyframes */}
      <style>{`
        @keyframes trailerFadeIn {
          from { opacity: 0; transform: scale(1.02); }
          to { opacity: 1; transform: scale(1); }
        }
        .poster-cell:hover { transform: scale(1.04); box-shadow: 0 8px 30px rgba(124,58,237,0.25); }
        .poster-cell:hover .poster-overlay { opacity: 1; }
      `}</style>

      <Box
        key={currentReel.id}
        style={{
          position: "absolute",
          inset: 0,
          animation: "trailerFadeIn 0.35s ease",
        }}
      >
      {/* Ambient backdrop (blurred movie backdrop behind letterbox) */}
      {currentReel.movieBackdrop && (
        <Box
          style={{
            position: "absolute",
            inset: 0,
            overflow: "hidden",
            zIndex: 0,
          }}
        >
          <Image
            src={tmdbImage.backdrop(currentReel.movieBackdrop, "w1280") ?? ""}
            alt=""
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "blur(40px) brightness(0.3)",
              transform: "scale(1.1)",
            }}
          />
        </Box>
      )}

      {/* Full-screen YouTube Player — same approach as ClipsPage */}
      <Box
        ref={playerContainerRef}
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1,
        }}
      >
        <Box
          ref={ytMountRef}
          style={{
            width: "100%",
            height: "100%",
            pointerEvents: "none",
          }}
        />
        {/* Subtle mask to hide YouTube's internal UI (play/pause/prev/next buttons) */}
        <Box
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(0,0,0,0.12)",
            pointerEvents: "none",
          }}
        />
      </Box>

      {/* Cinematic letterbox vignette overlay */}
      <Box
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 2,
          pointerEvents: "none",
          background: `
            linear-gradient(to bottom, rgba(0,0,0,0.6) 0%, transparent 15%, transparent 85%, rgba(0,0,0,0.6) 100%),
            radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.3) 100%)
          `,
        }}
      />

      {/* Bottom fade for text readability */}
      <Box
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: "45%",
          background:
            "linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.4) 40%, transparent 100%)",
          pointerEvents: "none",
          zIndex: 3,
        }}
      />

      {/* Cover YouTube branding (logo + "Watch on YouTube" — bottom-right) */}
      <Box
        style={{
          position: "absolute",
          bottom: 0,
          right: 0,
          width: 260,
          height: 44,
          zIndex: 5,
          pointerEvents: "none",
          background: "linear-gradient(to left, #000 0%, transparent 50%)",
        }}
      />
      {/* Cover YouTube video title overlay (bottom-left) */}
      <Box
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          width: 220,
          height: 44,
          zIndex: 5,
          pointerEvents: "none",
          background: "linear-gradient(to right, #000 0%, transparent 50%)",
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
          padding: "12px 16px",
        }}
      >
        <Group gap={8}>
          <Badge
            size="sm"
            variant="filled"
            color="violet"
            style={{
              textTransform: "uppercase",
              letterSpacing: "0.5px",
              fontWeight: 700,
            }}
          >
            Trailers
          </Badge>
          <Badge
            size="sm"
            variant="filled"
            color="dark"
            style={{ background: "rgba(255,255,255,0.1)" }}
          >
            {currentIndex + 1} / {reels.length}
          </Badge>
        </Group>
        <Group gap={6}>
          {onSearch && (
            <ActionIcon
              variant="transparent"
              c="white"
              size="md"
              onClick={onSearch}
              style={{
                background: "rgba(0,0,0,0.45)",
                backdropFilter: "blur(12px)",
                borderRadius: "50%",
                width: 36,
                height: 36,
                transition: "transform 0.15s",
              }}
            >
              <Search size={15} />
            </ActionIcon>
          )}
          <ActionIcon
            variant="transparent"
            c="white"
            size="md"
            onClick={toggleFullscreen}
            style={{
              background: "rgba(0,0,0,0.45)",
              backdropFilter: "blur(12px)",
              borderRadius: "50%",
              width: 36,
              height: 36,
              transition: "transform 0.15s",
            }}
          >
            <Maximize2 size={15} />
          </ActionIcon>
        </Group>
      </Box>

      {/* Bottom: movie details + actions */}
      <Box
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 5,
          padding: "16px 16px 20px",
          display: "flex",
          alignItems: "flex-end",
          gap: 12,
        }}
      >
        {/* Movie details */}
        <Box style={{ flex: 1, minWidth: 0 }}>
          <Box
            style={{
              display: "flex",
              gap: 12,
              alignItems: "flex-end",
            }}
          >
            {currentReel.moviePoster && (
              <Box
                style={{
                  flexShrink: 0,
                  width: 56,
                  borderRadius: 8,
                  overflow: "hidden",
                  boxShadow: "0 8px 30px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.06)",
                  transform: "translateY(-4px)",
                }}
              >
                <Image
                  src={tmdbImage.poster(currentReel.moviePoster, "w92") ?? ""}
                  alt={currentReel.movieTitle}
                  w={56}
                  h={84}
                  fit="cover"
                />
              </Box>
            )}
            <Box style={{ flex: 1, minWidth: 0 }}>
              <Text
                size="lg"
                fw={700}
                c="white"
                truncate
                style={{
                  textShadow: "0 2px 12px rgba(0,0,0,0.9)",
                  fontFamily: "var(--font-display)",
                  lineHeight: 1.2,
                }}
              >
                {currentReel.movieTitle}
              </Text>
              <Group gap={8} mt={4}>
                {currentReel.releaseDate && (
                  <Text size="11px" c="gray.4" fw={500}>
                    {currentReel.releaseDate.slice(0, 4)}
                  </Text>
                )}
                {currentReel.voteAverage > 0 && (
                  <Group gap={3}>
                    <Star size={11} fill="#f59e0b" color="#f59e0b" />
                    <Text size="11px" c="yellow.5" fw={700}>
                      {currentReel.voteAverage.toFixed(1)}
                    </Text>
                  </Group>
                )}
                <Badge
                  size="xs"
                  variant="filled"
                  color="rgba(255,255,255,0.08)"
                  style={{
                    color: "rgba(255,255,255,0.6)",
                    textTransform: "none",
                    fontWeight: 500,
                    background: "rgba(255,255,255,0.08)",
                  }}
                >
                  Trailer
                </Badge>
              </Group>
              {currentReel.genreIds.length > 0 && (
                <Text size="10px" c="gray.5" mt={3}>
                  {genreNames(currentReel.genreIds)}
                </Text>
              )}
              {currentReel.caption && (
                <Text
                  size="11px"
                  c="gray.4"
                  lineClamp={2}
                  mt={4}
                  style={{
                    textShadow: "0 1px 6px rgba(0,0,0,0.8)",
                    lineHeight: 1.4,
                  }}
                >
                  {currentReel.caption}
                </Text>
              )}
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
                  textDecoration: "none",
                  textShadow: "0 1px 6px rgba(0,0,0,0.8)",
                  transition: "color 0.15s",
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
          onSkip={onSkip}
          muted={isMuted}
          onToggleMute={() => setIsMuted(!isMuted)}
          size="sm"
        />
      </Box>

      {/* Next trailer peek */}
      {nextReel && (
        <Box
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 4,
            height: 48,
            pointerEvents: "none",
          }}
        >
          <Box
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 100%)",
            }}
          />
          <Group gap={8} px={16} pb={4} pt={20} style={{ position: "relative", zIndex: 1 }}>
            <ChevronUp size={12} color="rgba(255,255,255,0.4)" />
            {nextReel.moviePoster && (
              <Image
                src={tmdbImage.poster(nextReel.moviePoster, "w92") ?? ""}
                alt=""
                w={16}
                h={24}
                fit="cover"
                radius={2}
                style={{ opacity: 0.6 }}
              />
            )}
            <Text size="9px" c="gray.5" truncate style={{ letterSpacing: "0.3px" }}>
              Up next: {nextReel.movieTitle}
            </Text>
          </Group>
        </Box>
      )}

      {/* Loading more */}
      {loadingMore && (
        <Center
          style={{
            position: "absolute",
            bottom: 100,
            left: 0,
            right: 0,
            zIndex: 10,
          }}
        >
          <Paper
            px="md"
            py={6}
            radius="xl"
            style={{
              background: "rgba(0,0,0,0.7)",
              backdropFilter: "blur(16px)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <Group gap={8}>
              <Loader size={14} color="violet" />
              <Text size="xs" c="gray.4" fw={500}>Loading more trailers...</Text>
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
      </Box>{/* End fade wrapper */}
    </Box>
  );
}
