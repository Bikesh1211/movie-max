"use client";

import { ActionIcon, Group, Text } from "@mantine/core";
import { Heart, MessageCircle, Share2 } from "lucide-react";
import { useState } from "react";

interface ActionBarProps {
  likes: number;
  comments: number;
  shares: number;
  liked?: boolean;
  onLike?: () => void;
  onComment?: () => void;
  onShare?: () => void;
}

export function ActionBar({
  likes,
  comments,
  shares,
  liked = false,
  onLike,
  onComment,
  onShare,
}: ActionBarProps) {
  const [isLiked, setIsLiked] = useState(liked);
  const [likeCount, setLikeCount] = useState(likes);

  const handleLike = () => {
    if (isLiked) {
      setLikeCount((c) => c - 1);
    } else {
      setLikeCount((c) => c + 1);
    }
    setIsLiked(!isLiked);
    onLike?.();
  };

  return (
    <Group gap="lg" justify="space-between" wrap="nowrap">
      <Group gap="xs">
        <ActionIcon
          variant="subtle"
          color={isLiked ? "pink" : "gray"}
          onClick={handleLike}
          size="lg"
          style={{
            transition: "transform 0.2s var(--ease-spring)",
          }}
        >
          <Heart
            size={20}
            fill={isLiked ? "var(--mantine-color-pink-5)" : "none"}
          />
        </ActionIcon>
        <Text size="sm" c="dimmed">
          {formatCount(likeCount)}
        </Text>
      </Group>

      <Group gap="xs">
        <ActionIcon variant="subtle" color="gray" onClick={onComment} size="lg">
          <MessageCircle size={20} />
        </ActionIcon>
        <Text size="sm" c="dimmed">
          {formatCount(comments)}
        </Text>
      </Group>

      <Group gap="xs">
        <ActionIcon variant="subtle" color="gray" onClick={onShare} size="lg">
          <Share2 size={20} />
        </ActionIcon>
        <Text size="sm" c="dimmed">
          {formatCount(shares)}
        </Text>
      </Group>
    </Group>
  );
}

function formatCount(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return count.toString();
}
