"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  ActionIcon,
  Avatar,
  Box,
  Text,
  Image,
  Loader,
} from "@mantine/core";
import {
  Heart,
  MessageCircle,
  Share2,
  Volume2,
  VolumeX,
  ChevronLeft,
} from "lucide-react";

import { VideoPlayer } from "@/components/shared/VideoPlayer";
import { CommentsSheet } from "@/components/shared/CommentsSheet";

interface FeedItemData {
  id: string;
  type: "review" | "reel" | "discussion" | "trailer";
  content: string | null;
  rating: number | null;
  likes: number;
  createdAt: string;
  videoUrl: string | null;
  thumbnailUrl: string | null;
  title: string | null;
  trailerKey: string | null;
  trailerName: string | null;
  caption: string | null;
  movieId: number | null;
  movieTitle: string | null;
  moviePoster: string | null;
  movieBackdrop: string | null;
  username: string;
  displayName: string;
  avatarUrl: string | null;
}

function formatCount(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return count.toString();
}

export function ReelsFeed() {
  const [items, setItems] = useState<FeedItemData[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [cursor, setCursor] = useState<string | null>(null);
  const [commentTarget, setCommentTarget] = useState<{ type: "review" | "post"; id: string } | null>(null);

  const touchStartY = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const fetchingRef = useRef(false);

  const fetchFeed = useCallback(async (cursorVal?: string | null) => {
    if (fetchingRef.current) return;
    fetchingRef.current = true;

    const params = new URLSearchParams({ limit: "10" });
    if (cursorVal) params.set("cursor", cursorVal);

    try {
      const res = await fetch(`/api/feed?${params}`);
      const json = await res.json();

      if (cursorVal) {
        setItems((prev) => [...prev, ...(json.data || [])]);
      } else {
        setItems(json.data || []);
      }
      setHasMore(json.hasMore ?? false);
      setCursor(json.cursor ?? null);
    } catch {
      // fail silently
    } finally {
      setLoading(false);
      setLoadingMore(false);
      fetchingRef.current = false;
    }
  }, []);

  useEffect(() => {
    fetchFeed(null);
  }, [fetchFeed]);

  const goTo = useCallback(
    (index: number) => {
      if (index < 0 || index >= items.length) return;
      setCurrentIndex(index);

      if (index >= items.length - 3 && hasMore && !loadingMore) {
        setLoadingMore(true);
        fetchFeed(cursor);
      }
    },
    [items.length, hasMore, loadingMore, fetchFeed, cursor],
  );

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      const diff = touchStartY.current - e.changedTouches[0].clientY;
      if (Math.abs(diff) > 50) {
        if (diff > 0) goTo(currentIndex + 1);
        else goTo(currentIndex - 1);
      }
    },
    [currentIndex, goTo],
  );

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      if (Math.abs(e.deltaY) > 30) {
        if (e.deltaY > 0) goTo(currentIndex + 1);
        else goTo(currentIndex - 1);
      }
    },
    [currentIndex, goTo],
  );

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") goTo(currentIndex + 1);
      if (e.key === "ArrowUp") goTo(currentIndex - 1);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [currentIndex, goTo]);

  const handleShare = useCallback(
    (item: FeedItemData) => {
      const url = `${window.location.origin}/feed/${item.id}`;
      const text = item.caption || item.content || `Check out ${item.movieTitle || "this"}`;
      if (navigator.share) {
        navigator.share({ title: `${item.displayName} on CineSphere`, text, url }).catch(() => {});
      } else {
        navigator.clipboard.writeText(url).catch(() => {});
      }
    },
    [],
  );

  if (loading) {
    return (
      <Box style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#000" }}>
        <Loader color="violet" />
      </Box>
    );
  }

  if (items.length === 0) {
    return (
      <Box style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#000" }}>
        <Text c="dimmed">No content yet</Text>
      </Box>
    );
  }

  const currentItem = items[currentIndex];

  return (
    <>
      <Box
        ref={containerRef}
        style={{
          height: "100dvh",
          overflow: "hidden",
          position: "relative",
          background: "#000",
        }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onWheel={handleWheel}
      >
        {/* Slide strip */}
        <Box
          style={{
            display: "flex",
            flexDirection: "column",
            transition: "transform 0.35s cubic-bezier(0.2, 0, 0, 1)",
            transform: `translateY(-${currentIndex * 100}vh)`,
            willChange: "transform",
          }}
        >
          {items.map((item, i) => (
            <Box
              key={`${item.type}-${item.id}`}
              style={{
                height: "100dvh",
                width: "100vw",
                position: "relative",
                overflow: "hidden",
                flexShrink: 0,
              }}
            >
              {/* Background media */}
              {i === currentIndex && item.trailerKey ? (
                <Box style={{ position: "absolute", inset: 0 }}>
                  <VideoPlayer type="youtube" videoKey={item.trailerKey} aspectRatio="9 / 16" />
                </Box>
              ) : i === currentIndex && item.videoUrl ? (
                <Box style={{ position: "absolute", inset: 0 }}>
                  <VideoPlayer type="html5" src={item.videoUrl} poster={item.thumbnailUrl ?? undefined} aspectRatio="9 / 16" />
                </Box>
              ) : (
                <Box
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
                  }}
                />
              )}

              {/* Poster/backdrop as fallback background */}
              {(i !== currentIndex || (!item.trailerKey && !item.videoUrl)) && item.movieBackdrop && (
                <Image
                  src={`https://image.tmdb.org/t/p/w780${item.movieBackdrop}`}
                  alt=""
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.3 }}
                />
              )}

              {/* Gradient overlays */}
              <Box
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 50%, rgba(0,0,0,0.2) 100%)",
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
                  padding: "12px 16px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  zIndex: 10,
                }}
              >
                <Box style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <ActionIcon variant="transparent" c="white" size="lg">
                    <ChevronLeft size={24} />
                  </ActionIcon>
                  <Text size="sm" c="white" fw={600}>Feed</Text>
                </Box>
              </Box>

              {/* Right action column */}
              <Box
                style={{
                  position: "absolute",
                  right: 12,
                  bottom: 140,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 20,
                  zIndex: 10,
                }}
              >
                <ActionIcon variant="transparent" size="xl" c="white">
                  <Heart size={28} />
                </ActionIcon>
                <Text size="xs" c="white" style={{ marginTop: -16 }}>
                  {formatCount(item.likes)}
                </Text>

                <ActionIcon
                  variant="transparent"
                  size="xl"
                  c="white"
                  onClick={() => {
                    const targetType = item.type === "review" ? "review" : "post";
                    setCommentTarget({ type: targetType, id: item.id });
                  }}
                >
                  <MessageCircle size={28} />
                </ActionIcon>
                <Text size="xs" c="white" style={{ marginTop: -16 }}>
                  0
                </Text>

                <ActionIcon variant="transparent" size="xl" c="white" onClick={() => handleShare(item)}>
                  <Share2 size={28} />
                </ActionIcon>
              </Box>

              {/* Bottom info */}
              <Box
                style={{
                  position: "absolute",
                  bottom: 32,
                  left: 16,
                  right: 80,
                  zIndex: 10,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <Avatar src={item.avatarUrl} size="sm" radius="xl" />
                  <Text size="sm" fw={600} c="white">
                    @{item.username}
                  </Text>
                </div>

                {item.movieTitle && (
                  <Text size="xs" c="gray.3" mb={4}>
                    🎬 {item.movieTitle}
                    {item.rating && ` • ${"★".repeat(item.rating)}`}
                  </Text>
                )}

                <Text size="sm" c="gray.3" lineClamp={3}>
                  {item.caption || item.content || ""}
                </Text>
              </Box>

              {/* Dot indicators */}
              <Box
                style={{
                  position: "absolute",
                  right: 6,
                  top: "50%",
                  transform: "translateY(-50%)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                  zIndex: 10,
                }}
              >
                {items.slice(0, 20).map((_, di) => (
                  <Box
                    key={di}
                    style={{
                      width: 4,
                      height: 4,
                      borderRadius: "50%",
                      background: di === i ? "white" : "rgba(255,255,255,0.3)",
                      transition: "background 0.2s",
                    }}
                  />
                ))}
              </Box>
            </Box>
          ))}

          {/* Loading more indicator */}
          {loadingMore && (
            <Box
              style={{
                height: "100dvh",
                width: "100vw",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Loader color="violet" />
            </Box>
          )}
        </Box>

        {/* Mute toggle */}
        <ActionIcon
          variant="transparent"
          size="lg"
          c="white"
          style={{ position: "absolute", top: 16, right: 16, zIndex: 20 }}
          onClick={() => setIsMuted(!isMuted)}
        >
          {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
        </ActionIcon>
      </Box>

      {/* Comments sheet */}
      {commentTarget && (
        <CommentsSheet
          opened={!!commentTarget}
          onClose={() => setCommentTarget(null)}
          targetType={commentTarget.type}
          targetId={commentTarget.id}
        />
      )}
    </>
  );
}
