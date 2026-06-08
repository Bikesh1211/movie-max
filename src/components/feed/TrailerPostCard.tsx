"use client";

import { useState, useCallback } from "react";
import { Card, Stack, Text, Image } from "@mantine/core";
import { Clock, Film } from "lucide-react";

import { ActionBar } from "@/components/shared/ActionBar";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { VideoPlayer } from "@/components/shared/VideoPlayer";
import { CommentsSheet } from "@/components/shared/CommentsSheet";

interface TrailerPostCardProps {
  id: string;
  username: string;
  displayName?: string;
  avatarUrl?: string | null;
  movieTitle?: string | null;
  moviePosterUrl?: string | null;
  trailerKey: string;
  trailerName?: string | null;
  caption?: string | null;
  likes: number;
  comments: number;
  shares: number;
  timestamp: string;
}

export function TrailerPostCard({
  id,
  username,
  displayName,
  avatarUrl,
  movieTitle,
  moviePosterUrl,
  trailerKey,
  trailerName,
  caption,
  likes,
  comments,
  shares,
  timestamp,
}: TrailerPostCardProps) {
  const [commentsOpen, setCommentsOpen] = useState(false);

  const handleShare = useCallback(() => {
    const url = `${window.location.origin}/post/${id}`;
    if (navigator.share) {
      navigator.share({
        title: trailerName || movieTitle || "Trailer",
        text: caption || "",
        url,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url).catch(() => {});
    }
  }, [id, trailerName, movieTitle, caption]);

  return (
    <>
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

          <VideoPlayer type="youtube" videoKey={trailerKey} aspectRatio="16 / 9" />

          {movieTitle && (
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {moviePosterUrl && (
                <Image
                  src={moviePosterUrl}
                  alt={movieTitle}
                  w={24}
                  h={36}
                  radius={4}
                  fit="cover"
                  style={{ flexShrink: 0 }}
                />
              )}
              <Text size="sm" fw={600} lineClamp={1}>
                <Film size={14} style={{ display: "inline", marginRight: 4 }} />
                {movieTitle}
              </Text>
            </div>
          )}

          {caption && (
            <Text size="sm" c="dimmed">
              {caption}
            </Text>
          )}

          <ActionBar
            likes={likes}
            comments={comments}
            shares={shares}
            onComment={() => setCommentsOpen(true)}
            onShare={handleShare}
          />
        </Stack>
      </Card>

      <CommentsSheet
        opened={commentsOpen}
        onClose={() => setCommentsOpen(false)}
        targetType="post"
        targetId={id}
      />
    </>
  );
}
