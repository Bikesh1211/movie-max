"use client";

import { useState, useCallback } from "react";
import { Card, Stack, Text } from "@mantine/core";

import { ActionBar } from "@/components/shared/ActionBar";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { VideoPlayer } from "@/components/shared/VideoPlayer";
import { CommentsSheet } from "@/components/shared/CommentsSheet";
import { Clock } from "lucide-react";

interface ReelCardProps {
  id: string;
  username: string;
  displayName?: string;
  avatarUrl?: string | null;
  videoUrl: string;
  thumbnailUrl?: string | null;
  caption?: string | null;
  movieTitle?: string | null;
  likes: number;
  comments: number;
  shares: number;
  timestamp: string;
}

export function ReelCard({
  id,
  username,
  displayName,
  avatarUrl,
  videoUrl,
  thumbnailUrl,
  caption,
  movieTitle,
  likes,
  comments,
  shares,
  timestamp,
}: ReelCardProps) {
  const [commentsOpen, setCommentsOpen] = useState(false);

  const handleShare = useCallback(() => {
    const url = `${window.location.origin}/post/${id}`;
    if (navigator.share) {
      navigator.share({ title: `Reel by ${displayName || username}`, text: caption || "", url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url).catch(() => {});
    }
  }, [id, displayName, username, caption]);

  return (
    <>
      <Card padding={0} radius="lg" withBorder style={{ overflow: "hidden", animation: "fadeIn 0.3s ease" }}>
        <Stack gap={0}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "12px 16px 0" }}>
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

          <VideoPlayer type="html5" src={videoUrl} poster={thumbnailUrl ?? undefined} aspectRatio="9 / 16" />

          <div style={{ padding: "8px 16px 12px" }}>
            {movieTitle && (
              <Text size="sm" fw={600} lineClamp={1} mb={4}>
                {movieTitle}
              </Text>
            )}
            {caption && (
              <Text size="sm" c="dimmed" lineClamp={3}>
                {caption}
              </Text>
            )}
          </div>

          <div style={{ padding: "0 16px 12px" }}>
            <ActionBar
              likes={likes}
              comments={comments}
              shares={shares}
              onComment={() => setCommentsOpen(true)}
              onShare={handleShare}
            />
          </div>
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
