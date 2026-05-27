"use client";

import { Box, Card, Image, Stack, Text } from "@mantine/core";
import { Clock, Play } from "lucide-react";

import { ActionBar } from "@/components/shared/ActionBar";
import { UserAvatar } from "@/components/shared/UserAvatar";

interface ReelPreviewCardProps {
  username: string;
  displayName?: string;
  avatarUrl?: string | null;
  thumbnailUrl: string;
  movieTitle?: string;
  likes: number;
  comments: number;
  shares: number;
  timestamp: string;
  duration: string;
  onPlay?: () => void;
}

export function ReelPreviewCard({
  username,
  displayName,
  avatarUrl,
  thumbnailUrl,
  movieTitle,
  likes,
  comments,
  shares,
  timestamp,
  duration,
  onPlay,
}: ReelPreviewCardProps) {
  return (
    <Card padding={0} radius="lg" style={{ overflow: "hidden", animation: "fadeIn 0.3s ease" }}>
      <Box style={{ position: "relative", aspectRatio: "16 / 9", overflow: "hidden" }}>
        <Image
          src={thumbnailUrl}
          alt="Reel thumbnail"
          height={280}
          fit="cover"
          style={{ cursor: "pointer" }}
          onClick={onPlay}
        />
        <Box
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 50%)",
          }}
        />

        <Box
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            cursor: "pointer",
            opacity: 0.9,
            transition: "opacity 0.2s, transform 0.2s",
          }}
          onClick={onPlay}
        >
          <Box
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: "rgba(124,58,237,0.9)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 4px 20px rgba(124,58,237,0.4)",
            }}
          >
            <Play size={24} color="white" fill="white" />
          </Box>
        </Box>

        <Box
          style={{
            position: "absolute",
            bottom: 8,
            right: 8,
            background: "rgba(0,0,0,0.7)",
            borderRadius: 4,
            padding: "2px 6px",
          }}
        >
          <Text size="xs" c="white">
            {duration}
          </Text>
        </Box>
      </Box>

      <Stack p="md" gap="sm">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <UserAvatar
            username={username}
            displayName={displayName}
            avatarUrl={avatarUrl}
            size="sm"
          />
          <Text size="xs" c="dimmed" style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Clock size={12} />
            {timestamp}
          </Text>
        </div>

        {movieTitle && (
          <Text size="sm" c="dimmed" lineClamp={1}>
            🎬 {movieTitle}
          </Text>
        )}

        <ActionBar likes={likes} comments={comments} shares={shares} />
      </Stack>
    </Card>
  );
}
