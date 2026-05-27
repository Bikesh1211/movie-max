"use client";

import { Card, Stack, Text } from "@mantine/core";
import { Clock, MessageCircle } from "lucide-react";

import { ActionBar } from "@/components/shared/ActionBar";
import { UserAvatar } from "@/components/shared/UserAvatar";

interface DiscussionCardProps {
  username: string;
  displayName?: string;
  avatarUrl?: string | null;
  topic: string;
  preview: string;
  likes: number;
  comments: number;
  shares: number;
  timestamp: string;
}

export function DiscussionCard({
  username,
  displayName,
  avatarUrl,
  topic,
  preview,
  likes,
  comments,
  shares,
  timestamp,
}: DiscussionCardProps) {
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

        <div>
          <Text fw={700} size="md" style={{ fontFamily: "var(--font-display)" }}>
            {topic}
          </Text>
          <Text size="sm" c="dimmed" lineClamp={3} mt={4}>
            {preview}
          </Text>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            color: "var(--mantine-color-cineSphereViolet-5)",
          }}
        >
          <MessageCircle size={14} />
          <Text size="sm">{comments} comments</Text>
        </div>

        <ActionBar likes={likes} comments={comments} shares={shares} />
      </Stack>
    </Card>
  );
}
