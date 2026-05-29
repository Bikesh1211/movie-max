"use client";

import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import {
  ActionIcon,
  Box,
  Text,
  Image,
  Loader,
  Tooltip,
  Badge,
} from "@mantine/core";
import {
  Heart,
  MessageCircle,
  Share2,
  Info,
  Volume2,
  VolumeX,
} from "lucide-react";
import { loadYouTubeAPI } from "@/lib/youtube/player";

interface ClipItem {
  id: string;
  videoKey: string;
  videoName: string | null;
  videoType: string;
  movieId: number;
  movieTitle: string;
  moviePoster: string | null;
  movieBackdrop: string | null;
  caption: string | null;
}

const TYPE_COLORS: Record<string, string> = {
  Clip: "#7c3aed",
  "Behind the Scenes": "#f59e0b",
  Featurette: "#22c55e",
  Bloopers: "#ef4444",
};

export default function ClipsPage() {
  const [clips, setClips] = useState<ClipItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [muted, setMuted] = useState(true);
  const [showInfo, setShowInfo] = useState(false);
  const [apiReady, setApiReady] = useState(false);

  const playerContainerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YT.Player | null>(null);
  const touchStartY = useRef(0);
  const seedRef = useRef(0);
  const currentIndexRef = useRef(currentIndex);
  const seed = useMemo(() => Math.floor(Math.random() * 100), []);

  useEffect(() => {
    seedRef.current = seed;
  }, [seed]);

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  const ch = "calc(100dvh - var(--app-shell-footer-height, 0px))";

  useEffect(() => {
    setLoading(true);
    fetch(`/api/clips?seed=${seed}`)
      .then((r) => r.json())
      .then((json) => {
        setClips(json.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadYouTubeAPI()
      .then(() => setApiReady(true))
      .catch(() => {});
  }, []);

  const goTo = useCallback(
    (index: number) => {
      if (index < 0 || index >= clips.length) return;
      setCurrentIndex(index);
      setShowInfo(false);
    },
    [clips.length],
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

  useEffect(() => {
    const handler = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > 30) {
        e.preventDefault();
        if (e.deltaY > 0) goTo(currentIndexRef.current + 1);
        else goTo(currentIndexRef.current - 1);
      }
    };
    window.addEventListener("wheel", handler, { passive: false });
    return () => window.removeEventListener("wheel", handler);
  }, [goTo]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") goTo(currentIndex + 1);
      if (e.key === "ArrowUp") goTo(currentIndex - 1);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [currentIndex, goTo]);

  useEffect(() => {
    if (!apiReady) return;
    const container = playerContainerRef.current;
    if (!container) return;
    const clip = clips[currentIndex];
    if (!clip?.videoKey) return;

    const player = new YT.Player(container, {
      videoId: clip.videoKey,
      height: "100%",
      width: "100%",
      playerVars: {
        autoplay: 1,
        mute: muted ? 1 : 0,
        controls: 0,
        modestbranding: 1,
        rel: 0,
        iv_load_policy: 3,
        fs: 0,
        playsinline: 1,
      },
      events: {
        onReady: (e: YT.PlayerEvent) => {
          e.target.playVideo();
        },
        onStateChange: (e: YT.PlayerEvent) => {
          if (e.target.getPlayerState() === 0) {
            goTo(currentIndex + 1);
          }
        },
      },
    });

    playerRef.current = player;

    return () => {
      player.destroy();
      playerRef.current = null;
    };
  }, [apiReady, currentIndex, clips]);

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    if (muted) player.mute();
    else player.unMute();
  }, [muted]);

  useEffect(() => {
    return () => {
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, []);

  if (loading) {
    return (
      <Box
        style={{
          height: ch,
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

  if (clips.length === 0) {
    return (
      <Box
        style={{
          height: ch,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#000",
          gap: 16,
        }}
      >
        <Text size="lg" c="dimmed">
          No clips available
        </Text>
        <Text size="sm" c="dimmed">
          Try again later for new movie clips
        </Text>
      </Box>
    );
  }

  const currentClip = clips[currentIndex];

  return (
    <Box
      style={{
        height: ch,
        width: "100%",
        overflow: "hidden",
        position: "relative",
        background: "#000",
        userSelect: "none",
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Slide strip */}
      <Box
        style={{
          display: "flex",
          flexDirection: "column",
          transition: "transform 0.35s cubic-bezier(0.2, 0, 0, 1)",
          transform: `translateY(calc(-${currentIndex} * (100dvh - var(--app-shell-footer-height, 0px))))`,
          willChange: "transform",
        }}
      >
        {clips.map((clip, i) => {
          const isActive = i === currentIndex;

          return (
            <Box
              key={clip.id}
              style={{
                height: ch,
                width: "100%",
                position: "relative",
                overflow: "hidden",
                flexShrink: 0,
              }}
            >
              {/* Backdrop */}
              {clip.movieBackdrop && (
                <Image
                  src={`https://image.tmdb.org/t/p/w1280${clip.movieBackdrop}`}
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

              {/* YouTube Player (active only) */}
              {isActive && clip.videoKey && (
                <Box
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 2,
                  }}
                >
                  <Box
                    ref={playerContainerRef}
                    style={{
                      width: "100%",
                      height: "100%",
                    }}
                  />
                </Box>
              )}

              {/* Bottom gradient */}
              <Box
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: "30%",
                  background:
                    "linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0) 100%)",
                  pointerEvents: "none",
                  zIndex: 3,
                }}
              />

              {/* Caption overlay */}
              {showInfo && clip.caption && (
                <Box
                  style={{
                    position: "absolute",
                    top: 80,
                    left: 16,
                    right: 16,
                    zIndex: 12,
                    background: "rgba(0,0,0,0.75)",
                    backdropFilter: "blur(8px)",
                    padding: 16,
                    borderRadius: 12,
                  }}
                >
                  <Text size="sm" c="gray.3">
                    {clip.caption}
                  </Text>
                </Box>
              )}

              {/* Bottom section */}
              <Box
                style={{
                  position: "absolute",
                  bottom: 24,
                  left: 16,
                  right: 80,
                  zIndex: 10,
                }}
              >
                {/* Clip type badge */}
                {clip.videoType && (
                  <Badge
                    size="sm"
                    style={{
                      background: TYPE_COLORS[clip.videoType] || "#7c3aed",
                      marginBottom: 8,
                    }}
                  >
                    {clip.videoType}
                  </Badge>
                )}

                {/* Movie title */}
                <Text
                  size="xl"
                  fw={700}
                  c="white"
                  style={{
                    fontFamily: "var(--font-display)",
                    lineHeight: 1.2,
                  }}
                >
                  {clip.movieTitle}
                </Text>

                {clip.videoName && (
                  <Text size="xs" c="gray.4" mt={2}>
                    {clip.videoName}
                  </Text>
                )}
              </Box>

              {/* Right action column */}
              <Box
                style={{
                  position: "absolute",
                  right: 12,
                  bottom: 100,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 18,
                  zIndex: 10,
                }}
              >
                <Tooltip label="Like" position="left" withArrow>
                  <ActionIcon variant="transparent" size="xl" c="white">
                    <Heart size={28} />
                  </ActionIcon>
                </Tooltip>
                <Text size="xs" c="white" style={{ marginTop: -14 }}>
                  0
                </Text>

                <Tooltip label="Comments" position="left" withArrow>
                  <ActionIcon variant="transparent" size="xl" c="white">
                    <MessageCircle size={28} />
                  </ActionIcon>
                </Tooltip>
                <Text size="xs" c="white" style={{ marginTop: -14 }}>
                  0
                </Text>

                <Tooltip label="Share" position="left" withArrow>
                  <ActionIcon variant="transparent" size="xl" c="white">
                    <Share2 size={28} />
                  </ActionIcon>
                </Tooltip>

                <Tooltip label={muted ? "Unmute" : "Mute"} position="left" withArrow>
                  <ActionIcon
                    variant="transparent"
                    size="xl"
                    c="white"
                    onClick={() => setMuted(!muted)}
                  >
                    {muted ? <VolumeX size={26} /> : <Volume2 size={26} />}
                  </ActionIcon>
                </Tooltip>

                <Tooltip label={showInfo ? "Hide info" : "Show info"} position="left" withArrow>
                  <ActionIcon
                    variant="transparent"
                    size="xl"
                    c={showInfo ? "violet" : "white"}
                    onClick={() => setShowInfo(!showInfo)}
                  >
                    <Info size={24} />
                  </ActionIcon>
                </Tooltip>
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
                {clips.slice(0, 20).map((_, di) => (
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
          );
        })}
      </Box>
    </Box>
  );
}
