"use client";

import { useState, useRef, useCallback } from "react";
import {
  ActionIcon,
  Avatar,
  Box,
  Image,
  Text,
} from "@mantine/core";
import {
  Heart,
  MessageCircle,
  Share2,
  Volume2,
  VolumeX,
} from "lucide-react";

const MOCK_REELS = [
  {
    id: 1,
    video: "https://picsum.photos/seed/reel1/360/640",
    user: "film_edits",
    displayName: "Film Edits",
    avatar: "https://picsum.photos/seed/fe/50/50",
    movieTitle: "Interstellar",
    caption: "This scene is pure cinema perfection. The docking sequence hits different every time.",
    likes: 12400,
    comments: 143,
    shares: 2100,
  },
  {
    id: 2,
    video: "https://picsum.photos/seed/reel2/360/640",
    user: "cinephile42",
    displayName: "Alex Chen",
    avatar: "https://picsum.photos/seed/alex/50/50",
    movieTitle: "Dune: Part Two",
    caption: "Denis Villeneuve understood the assignment. Sandworms. Explosions. Paul Atreides.",
    likes: 8900,
    comments: 98,
    shares: 1500,
  },
];

export default function ReelsPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const touchStartY = useRef(0);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      const diff = touchStartY.current - e.changedTouches[0].clientY;
      if (Math.abs(diff) > 50) {
        if (diff > 0 && currentIndex < MOCK_REELS.length - 1) {
          setCurrentIndex((i) => i + 1);
        } else if (diff < 0 && currentIndex > 0) {
          setCurrentIndex((i) => i - 1);
        }
      }
    },
    [currentIndex]
  );

  const reel = MOCK_REELS[currentIndex];

  return (
    <Box
      style={{
        height: "calc(100vh - 64px)",
        overflow: "hidden",
        position: "relative",
        background: "#000",
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <Image
        src={reel.video}
        alt="Reel"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />

      {/* Gradient overlays */}
      <Box
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 40%, rgba(0,0,0,0.2) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Right action column */}
      <Box
        style={{
          position: "absolute",
          right: 16,
          bottom: 160,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
        }}
      >
        <ActionIcon variant="transparent" size="xl" c="white">
          <Heart size={28} />
        </ActionIcon>
        <Text size="xs" c="white" style={{ marginTop: -16 }}>
          {formatCount(reel.likes)}
        </Text>

        <ActionIcon variant="transparent" size="xl" c="white">
          <MessageCircle size={28} />
        </ActionIcon>
        <Text size="xs" c="white" style={{ marginTop: -16 }}>
          {reel.comments}
        </Text>

        <ActionIcon variant="transparent" size="xl" c="white">
          <Share2 size={28} />
        </ActionIcon>
        <Text size="xs" c="white" style={{ marginTop: -16 }}>
          {formatCount(reel.shares)}
        </Text>
      </Box>

      {/* Bottom info */}
      <Box
        style={{
          position: "absolute",
          bottom: 32,
          left: 16,
          right: 80,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <Avatar src={reel.avatar} size="sm" radius="xl" />
          <Text size="sm" fw={600} c="white">
            @{reel.user}
          </Text>
        </div>
        <Text size="xs" c="gray.3" mb={4}>
          🎬 {reel.movieTitle}
        </Text>
        <Text size="sm" c="gray.3" lineClamp={2}>
          {reel.caption}
        </Text>
      </Box>

      {/* Mute button */}
      <ActionIcon
        variant="transparent"
        size="lg"
        c="white"
        style={{ position: "absolute", top: 16, right: 16 }}
        onClick={() => setIsMuted(!isMuted)}
      >
        {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
      </ActionIcon>

      {/* Swipe indicator */}
      <Text
        size="xs"
        c="dimmed"
        style={{ position: "absolute", bottom: 8, left: "50%", transform: "translateX(-50%)" }}
      >
        Swipe up for next reel
      </Text>

      {/* Dot indicators */}
      <Box
        style={{
          position: "absolute",
          right: 8,
          top: "50%",
          transform: "translateY(-50%)",
          display: "flex",
          flexDirection: "column",
          gap: 4,
        }}
      >
        {MOCK_REELS.map((_, i) => (
          <Box
            key={i}
            style={{
              width: 4,
              height: 4,
              borderRadius: "50%",
              background: i === currentIndex ? "white" : "rgba(255,255,255,0.4)",
              transition: "background 0.2s",
            }}
          />
        ))}
      </Box>
    </Box>
  );
}

function formatCount(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return count.toString();
}
