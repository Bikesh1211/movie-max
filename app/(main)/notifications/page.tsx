"use client";

import { useEffect, useState } from "react";
import { Box, Group, Paper, Stack, Text } from "@mantine/core";
import { Bell, Heart, MessageCircle, UserPlus } from "lucide-react";

import { EmptyState } from "@/components/ui/EmptyState";

function formatTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const NOTIFICATION_ICONS: Record<string, typeof Heart> = {
  like: Heart,
  follow: UserPlus,
  comment: MessageCircle,
};

const NOTIFICATION_COLORS: Record<string, string> = {
  like: "pink",
  follow: "cineSphereViolet",
  comment: "blue",
};

interface Notification {
  id: number;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  sender: { username: string } | null;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/notifications")
      .then((r) => r.json())
      .then((json) => { setNotifications(json.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <Box maw={640} mx="auto" py="md" px="md">
      <Text fw={700} size="xl" mb="lg" style={{ fontFamily: "var(--font-display)" }}>
        Notifications
      </Text>

      {loading ? (
        <Text c="dimmed">Loading...</Text>
      ) : !notifications.length ? (
        <EmptyState icon={Bell} title="All caught up!" message="You'll see your notifications here when people interact with your content." />
      ) : (
        <>
          <Text size="sm" c="dimmed" mb="sm">Recent</Text>
          <Stack gap="sm">
            {notifications.map((n) => {
              const Icon = NOTIFICATION_ICONS[n.type] || Bell;
              const color = NOTIFICATION_COLORS[n.type] || "gray";

              return (
                <Paper
                  key={n.id}
                  p="sm"
                  radius="md"
                  withBorder
                  style={{
                    cursor: "pointer",
                    ...(n.isRead ? {} : { borderLeft: "3px solid var(--mantine-color-cineSphereViolet-5)" }),
                  }}
                >
                  <Group gap="sm" wrap="nowrap">
                    <Box
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: `var(--mantine-color-${color}-light)`,
                        color: `var(--mantine-color-${color}-5)`,
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={20} />
                    </Box>
                    <div style={{ flex: 1 }}>
                      <Text size="sm">{n.message || n.title}</Text>
                      {n.sender && <Text size="xs" c="dimmed">by @{n.sender.username}</Text>}
                      <Text size="xs" c="dimmed" mt={2}>{formatTimeAgo(n.createdAt)}</Text>
                    </div>
                  </Group>
                </Paper>
              );
            })}
          </Stack>
        </>
      )}
    </Box>
  );
}
