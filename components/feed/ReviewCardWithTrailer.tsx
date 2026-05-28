"use client";

import { useState, useCallback } from "react";
import { Card, Stack, Text, Image } from "@mantine/core";
import { Clock } from "lucide-react";

import { ActionBar } from "@/components/shared/ActionBar";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { VideoPlayer } from "@/components/shared/VideoPlayer";
import { CommentsSheet } from "@/components/shared/CommentsSheet";

interface ReviewCardWithTrailerProps {
  id: string;
  username: string;
  displayName?: string;
  avatarUrl?: string | null;
  movieTitle: string;
  moviePosterUrl?: string | null;
  rating: number;
  excerpt: string;
  trailerKey?: string | null;
  likes: number;
  comments: number;
  shares: number;
  timestamp: string;
}

export function ReviewCardWithTrailer({
  id,
  username,
  displayName,
  avatarUrl,
  movieTitle,
  moviePosterUrl,
  rating,
  excerpt,
  trailerKey,
  likes,
  comments,
  shares,
  timestamp,
}: ReviewCardWithTrailerProps) {
  const [commentsOpen, setCommentsOpen] = useState(false);

  const handleShare = useCallback(() => {
    const url = `${window.location.origin}/movies/${encodeURIComponent(movieTitle)}?review=${id}`;
    if (navigator.share) {
      navigator.share({ title: `Review: ${movieTitle}`, text: excerpt, url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url).catch(() => {});
    }
  }, [id, movieTitle, excerpt]);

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

          {trailerKey && (
            <VideoPlayer type="youtube" videoKey={trailerKey} aspectRatio="16 / 9" />
          )}

          <div style={{ display: "flex", gap: 12 }}>
            {moviePosterUrl && !trailerKey && (
              <Image
                src={moviePosterUrl}
                alt={movieTitle}
                w={40}
                h={60}
                radius={4}
                fit="cover"
                style={{ flexShrink: 0 }}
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
        targetType="review"
        targetId={id}
      />
    </>
  );
}
