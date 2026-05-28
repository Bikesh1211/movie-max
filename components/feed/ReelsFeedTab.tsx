"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { ActionIcon, Box, Text, Image, Loader, Tooltip } from "@mantine/core";
import { Heart, MessageCircle, Share2, Info } from "lucide-react";

import { VideoPlayer } from "@/components/shared/VideoPlayer";

interface ReelItem {
  id: string;
  trailerKey: string;
  trailerName: string | null;
  movieId: number;
  movieTitle: string;
  moviePoster: string | null;
  movieBackdrop: string | null;
  caption: string | null;
  likes: number;
}

export function ReelsFeedTab() {
  const [reels, setReels] = useState<ReelItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showInfo, setShowInfo] = useState(false);
  const touchStartY = useRef(0);

  const fetchReels = useCallback(async () => {
    try {
      const res = await fetch(`/api/feed?limit=25`);
      if (!res.ok) throw new Error("Failed");
      const json = await res.json();
      const items: ReelItem[] = (json.data || []).filter(
        (d: { trailerKey: unknown; movieTitle: unknown }) =>
          d.trailerKey && d.movieTitle,
      );
      if (items.length > 0) {
        setReels(items);
      } else {
        throw new Error("No trailers");
      }
    } catch {
      try {
        const key = process.env.NEXT_PUBLIC_TMDB_API_KEY;
        const tmdbRes = await fetch(
          `https://api.themoviedb.org/3/trending/movie/week?api_key=${key}&language=en-US`,
        );
        const tmdbJson = await tmdbRes.json();
        const results = (tmdbJson.results || []).slice(0, 15);
        const fallback: ReelItem[] = results.map(
          (m: {
            id: number;
            title: string;
            poster_path: string | null;
            backdrop_path: string | null;
            overview: string;
          }) => ({
            id: `trending-${m.id}`,
            trailerKey: "",
            trailerName: null,
            movieId: m.id,
            movieTitle: m.title || "Movie",
            moviePoster: m.poster_path,
            movieBackdrop: m.backdrop_path,
            caption: m.overview || null,
            likes: 0,
          }),
        );
        setReels(fallback);
        fallback.forEach((item) => {
          fetch(`/api/movies/${item.movieId}`)
            .then((r) => r.json())
            .then((d) => {
              const videos = d.data?.videos || [];
              const t = videos.find(
                (v: { site: string; type: string; key: string }) =>
                  v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser"),
              );
              if (t) {
                setReels((prev) =>
                  prev.map((r) =>
                    r.movieId === item.movieId
                      ? { ...r, trailerKey: t.key, trailerName: t.name }
                      : r,
                  ),
                );
              }
            })
            .catch(() => {});
        });
      } catch {
        // empty
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReels();
  }, [fetchReels]);

  const goTo = useCallback((index: number) => {
    if (index < 0 || index >= reels.length) return;
    setCurrentIndex(index);
    setShowInfo(false);
  }, [reels.length]);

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

  useEffect(() => {
    const handler = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > 30) {
        if (e.deltaY > 0) goTo(currentIndex + 1);
        else goTo(currentIndex - 1);
      }
    };
    window.addEventListener("wheel", handler, { passive: true });
    return () => window.removeEventListener("wheel", handler);
  }, [currentIndex, goTo]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") goTo(currentIndex + 1);
      if (e.key === "ArrowUp") goTo(currentIndex - 1);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [currentIndex, goTo]);

  if (loading) {
    return (
      <Box
        style={{
          height: "100dvh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#000",
        }}
      >
        <Loader color="violet" />
      </Box>
    );
  }

  if (reels.length === 0) {
    return (
      <Box
        style={{
          height: "100dvh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#000",
        }}
      >
        <Text c="dimmed">No reels available</Text>
      </Box>
    );
  }

  return (
    <Box
      style={{
        height: "100dvh",
        overflow: "hidden",
        position: "relative",
        background: "#000",
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <Box
        style={{
          display: "flex",
          flexDirection: "column",
          transition: "transform 0.35s cubic-bezier(0.2, 0, 0, 1)",
          transform: `translateY(-${currentIndex * 100}vh)`,
          willChange: "transform",
        }}
      >
        {reels.map((reel, i) => (
          <Box
            key={reel.id}
            style={{
              height: "100dvh",
              width: "100vw",
              position: "relative",
              overflow: "hidden",
              flexShrink: 0,
            }}
          >
            {/* Backdrop */}
            {reel.movieBackdrop && (
              <Image
                src={`https://image.tmdb.org/t/p/w1280${reel.movieBackdrop}`}
                alt=""
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            )}

            {/* Gradient overlay */}
            <Box
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.3) 50%, rgba(0,0,0,0.5) 100%)",
                pointerEvents: "none",
              }}
            />

            {/* Video player (active only) */}
            {i === currentIndex && reel.trailerKey && (
              <Box style={{ position: "absolute", inset: 0 }}>
                <VideoPlayer
                  type="youtube"
                  videoKey={reel.trailerKey}
                  aspectRatio="9 / 16"
                  playMode="auto"
                />
              </Box>
            )}

            {/* Caption overlay (toggle) */}
            {showInfo && reel.caption && (
              <Box
                style={{
                  position: "absolute",
                  top: 80,
                  left: 16,
                  right: 16,
                  zIndex: 10,
                  background: "rgba(0,0,0,0.75)",
                  backdropFilter: "blur(8px)",
                  padding: 16,
                  borderRadius: 12,
                }}
              >
                <Text size="sm" c="gray.3">
                  {reel.caption}
                </Text>
              </Box>
            )}

            {/* Bottom info */}
            <Box
              style={{
                position: "absolute",
                bottom: 100,
                left: 16,
                right: 80,
                zIndex: 10,
              }}
            >
              <Text
                size="xl"
                fw={700}
                c="white"
                style={{ fontFamily: "var(--font-display)", marginBottom: 8 }}
              >
                {reel.movieTitle}
              </Text>
              {reel.trailerName && (
                <Text size="xs" c="gray.4">
                  {reel.trailerName}
                </Text>
              )}
            </Box>

            {/* Right action column */}
            <Box
              style={{
                position: "absolute",
                right: 12,
                bottom: 160,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 20,
                zIndex: 10,
              }}
            >
              <Tooltip label="Like" position="left" withArrow>
                <ActionIcon variant="transparent" size="xl" c="white">
                  <Heart size={28} />
                </ActionIcon>
              </Tooltip>
              <Text size="xs" c="white" style={{ marginTop: -16 }}>
                {reel.likes || 0}
              </Text>

              <Tooltip label="Comments" position="left" withArrow>
                <ActionIcon variant="transparent" size="xl" c="white">
                  <MessageCircle size={28} />
                </ActionIcon>
              </Tooltip>
              <Text size="xs" c="white" style={{ marginTop: -16 }}>
                0
              </Text>

              <Tooltip label="Share" position="left" withArrow>
                <ActionIcon variant="transparent" size="xl" c="white">
                  <Share2 size={28} />
                </ActionIcon>
              </Tooltip>
            </Box>

            {/* Info toggle button */}
            <Box
              style={{
                position: "absolute",
                bottom: 100,
                right: 16,
                zIndex: 10,
              }}
            >
              <Tooltip label={showInfo ? "Hide info" : "Show info"} position="left" withArrow>
                <ActionIcon
                  variant="transparent"
                  size="md"
                  c={showInfo ? "violet" : "white"}
                  onClick={() => setShowInfo(!showInfo)}
                >
                  <Info size={20} />
                </ActionIcon>
              </Tooltip>
            </Box>

            {/* Poster inset */}
            <Box
              style={{
                position: "absolute",
                bottom: 180,
                left: 16,
                zIndex: 10,
              }}
            >
              {reel.moviePoster && (
                <Image
                  src={`https://image.tmdb.org/t/p/w185${reel.moviePoster}`}
                  alt={reel.movieTitle}
                  w={60}
                  h={90}
                  radius={8}
                  fit="cover"
                  style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.5)" }}
                />
              )}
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
              {reels.slice(0, 20).map((_, di) => (
                <Box
                  key={di}
                  style={{
                    width: 4,
                    height: 4,
                    borderRadius: "50%",
                    background:
                      di === i ? "white" : "rgba(255,255,255,0.3)",
                    transition: "background 0.2s",
                  }}
                />
              ))}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
