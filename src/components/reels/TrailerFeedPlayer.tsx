"use client";

import { useEffect, useRef } from "react";
import { Box, Text, Image, Group, Paper, ActionIcon, Badge } from "@mantine/core";
import { Volume2, VolumeX, SkipForward, Play } from "lucide-react";
import { tmdbImage } from "@/lib/tmdb/client";

export interface QueueItem {
  movieId: number;
  title: string;
  trailerKey: string;
  posterPath: string | null;
  backdropPath: string | null;
  voteAverage: number;
  releaseDate: string | null;
}

interface TrailerFeedPlayerProps {
  queue: QueueItem[];
  currentIndex: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onEnded: () => void;
  onSkip: (index: number) => void;
}

const EMBED_BASE = "https://www.youtube.com/embed";

export function TrailerFeedPlayer({
  queue,
  currentIndex,
  isMuted,
  onToggleMute,
  onEnded,
  onSkip,
}: TrailerFeedPlayerProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const current = queue[currentIndex];
  const nextItems = queue.slice(currentIndex + 1, currentIndex + 6);

  useEffect(() => {
    const handler = (e: MessageEvent) => {
      try {
        const data = JSON.parse(e.data);
        if (data.event === "onStateChange" && data.info === 0) {
          onEnded();
        }
      } catch {
        // not JSON
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [onEnded]);

  if (!current) {
    return (
      <Box
        style={{
          borderRadius: 12,
          overflow: "hidden",
          background: "rgba(255,255,255,0.03)",
          border: "1px solid var(--mantine-color-default-border)",
          minHeight: 180,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text size="xs" c="dimmed" ta="center" px="md">
          Search for a movie or click a recommendation to start watching trailers
        </Text>
      </Box>
    );
  }

  return (
    <Box>
      <Box
        style={{
          position: "relative",
          borderRadius: 12,
          overflow: "hidden",
          background: "#000",
          aspectRatio: "16/9",
          border: "1px solid var(--mantine-color-default-border)",
        }}
      >
        <Box
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            overflow: "hidden",
          }}
        >
          <Box
            ref={iframeRef}
            component="iframe"
            src={`${EMBED_BASE}/${current.trailerKey}?autoplay=1&controls=0&modestbranding=1&rel=0&iv_load_policy=3&fs=0&playsinline=1&loop=0&mute=${isMuted ? "1" : "0"}&enablejsapi=1&origin=${typeof window !== "undefined" ? window.location.origin : ""}&widget_referrer=${typeof window !== "undefined" ? window.location.origin : ""}`}
            style={{
              width: "100%",
              height: "100%",
              border: 0,
              pointerEvents: "none",
            }}
            allow="autoplay; encrypted-media"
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

        {/* Cover YouTube branding (logo + "Watch on YouTube") */}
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
        {/* Cover YouTube video title overlay */}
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

        <Box
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: 80,
            background: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 100%)",
            pointerEvents: "none",
          }}
        />

        <Box
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            padding: "8px 10px",
            display: "flex",
            gap: 8,
            alignItems: "flex-end",
          }}
        >
          {current.posterPath && (
            <Image
              src={tmdbImage.poster(current.posterPath, "w92") ?? ""}
              alt=""
              w={28}
              h={42}
              fit="cover"
              radius={4}
              style={{ flexShrink: 0, boxShadow: "0 2px 8px rgba(0,0,0,0.4)" }}
            />
          )}
          <Box style={{ flex: 1, minWidth: 0 }}>
            <Text size="sm" fw={600} c="white" truncate style={{ textShadow: "0 1px 4px rgba(0,0,0,0.6)" }}>
              {current.title}
            </Text>
            <Group gap={6}>
              {current.releaseDate && (
                <Text size="10px" c="gray.4">
                  {current.releaseDate.slice(0, 4)}
                </Text>
              )}
              {current.voteAverage > 0 && (
                <Text size="10px" c="yellow.5">
                  ⭐ {current.voteAverage.toFixed(1)}
                </Text>
              )}
            </Group>
          </Box>
        </Box>

        <ActionIcon
          variant="transparent"
          color="white"
          size="sm"
          style={{
            position: "absolute",
            top: 6,
            right: 6,
            background: "rgba(0,0,0,0.4)",
            borderRadius: "50%",
            width: 28,
            height: 28,
          }}
          onClick={onToggleMute}
        >
          {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
        </ActionIcon>

        <Badge
          size="xs"
          variant="filled"
          color="violet"
          style={{
            position: "absolute",
            top: 6,
            left: 6,
            pointerEvents: "none",
          }}
        >
          {currentIndex + 1}/{queue.length}
        </Badge>
      </Box>

      {nextItems.length > 0 && (
        <Box mt={8}>
          <Group justify="space-between" mb={4}>
            <Text size="10px" c="dimmed" fw={500}>Up next</Text>
            {currentIndex < queue.length - 1 && (
              <ActionIcon variant="subtle" color="gray" size="sm" onClick={() => onSkip(currentIndex + 1)}>
                <SkipForward size={14} />
              </ActionIcon>
            )}
          </Group>
          <Box
            style={{
              display: "flex",
              gap: 6,
              overflowX: "auto",
              scrollbarWidth: "none",
              paddingBottom: 2,
            }}
          >
            {nextItems.map((item, i) => (
              <Box
                key={`${item.movieId}-${i}`}
                style={{ flexShrink: 0, width: 80, cursor: "pointer" }}
                onClick={() => onSkip(currentIndex + 1 + i)}
              >
                <Paper
                  radius="sm"
                  style={{
                    overflow: "hidden",
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid var(--mantine-color-default-border)",
                    position: "relative",
                  }}
                >
                  <Image
                    src={tmdbImage.poster(item.posterPath, "w92") ?? "/placeholder-poster.svg"}
                    alt=""
                    w={80}
                    h={120}
                    fit="cover"
                  />
                  <Box
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "rgba(0,0,0,0.3)",
                    }}
                  >
                    <Play size={16} fill="white" color="white" />
                  </Box>
                </Paper>
                <Text size="9px" c="gray.5" lineClamp={1} mt={2}>
                  {item.title}
                </Text>
              </Box>
            ))}
          </Box>
        </Box>
      )}
    </Box>
  );
}
