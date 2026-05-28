"use client";

import { Card, Stack, Text } from "@mantine/core";
import { Clock } from "lucide-react";

import { ActionBar } from "@/components/shared/ActionBar";
import { UserAvatar } from "@/components/shared/UserAvatar";

interface ReviewCardCompactProps {
  username: string;
  displayName?: string;
  avatarUrl?: string | null;
  movieTitle: string;
  moviePosterUrl?: string;
  rating: number;
  excerpt: string;
  likes: number;
  comments: number;
  shares: number;
  timestamp: string;
}

export function ReviewCardCompact({
  username,
  displayName,
  avatarUrl,
  movieTitle,
  moviePosterUrl,
  rating,
  excerpt,
  likes,
  comments,
  shares,
  timestamp,
}: ReviewCardCompactProps) {
  return (
    <Card padding="md" radius="lg" withBorder style={{ animation: "fadeIn 0.3s ease" }}>
      <Stack gap="sm">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <UserAvatar
            username={username}
            displayName={displayName}
            avatarUrl={avatarUrl}
            size="md"
          />
          <Text size="xs" c="dimmed" style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Clock size={12} />
            {timestamp}
          </Text>
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          {moviePosterUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={moviePosterUrl}
              alt={movieTitle}
              width={40}
              height={60}
              style={{ borderRadius: 4, objectFit: "cover", flexShrink: 0 }}
            />
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <Text fw={600} size="sm" lineClamp={1}>
              {movieTitle}
            </Text>
            <Text size="sm" c="yellow" my={4}>
              {"★".repeat(rating)}{"☆".repeat(5 - rating)}
            </Text>
            <Text size="sm" c="dimmed" lineClamp={2}>
              {excerpt}
            </Text>
          </div>
        </div>

        <ActionBar likes={likes} comments={comments} shares={shares} />
      </Stack>
    </Card>
  );
}
