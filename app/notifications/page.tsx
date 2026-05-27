"use client";

import { Box, Group, Paper, Stack, Text } from "@mantine/core";
import {
  Bell,
  Heart,
  MessageCircle,
  UserPlus,
} from "lucide-react";

import { EmptyState } from "@/components/ui/EmptyState";

const MOCK_NOTIFICATIONS = [
  {
    id: 1,
    type: "like",
    icon: Heart,
    color: "pink",
    message: "sarah_watches liked your review of 'Inception'",
    time: "2h ago",
  },
  {
    id: 2,
    type: "follow",
    icon: UserPlus,
    color: "cineSphereViolet",
    message: "filmcritic followed you",
    time: "5h ago",
  },
  {
    id: 3,
    type: "comment",
    icon: MessageCircle,
    color: "blue",
    message: "movie_takes replied to your comment on 'Dune: Part Two'",
    time: "8h ago",
  },
];

export default function NotificationsPage() {
  const hasNotifications = MOCK_NOTIFICATIONS.length > 0;

  return (
    <Box maw={640} mx="auto" py="md" px="md">
      <Text fw={700} size="xl" mb="lg" style={{ fontFamily: "var(--font-display)" }}>
        Notifications
      </Text>

      {!hasNotifications ? (
        <EmptyState
          icon={Bell}
          title="All caught up!"
          message="You'll see your notifications here when people interact with your content."
        />
      ) : (
        <>
          <Text size="sm" c="dimmed" mb="sm">
            Today
          </Text>
          <Stack gap="sm">
            {MOCK_NOTIFICATIONS.map((n) => (
              <Paper
                key={n.id}
                p="sm"
                radius="md"
                style={{ cursor: "pointer" }}
                withBorder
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
                      background: `var(--mantine-color-${n.color}-light)`,
                      color: `var(--mantine-color-${n.color}-5)`,
                      flexShrink: 0,
                    }}
                  >
                    <n.icon size={20} />
                  </Box>
                  <div style={{ flex: 1 }}>
                    <Text size="sm">{n.message}</Text>
                    <Text size="xs" c="dimmed" mt={2}>
                      {n.time}
                    </Text>
                  </div>
                </Group>
              </Paper>
            ))}
          </Stack>
        </>
      )}
    </Box>
  );
}
