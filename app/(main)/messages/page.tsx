"use client";

import { useEffect, useState } from "react";
import {
  Container,
  Title,
  Text,
  Stack,
  Paper,
  Avatar,
  Group,
  Loader,
  Center,
  Badge,
} from "@mantine/core";
import { Inbox } from "lucide-react";
import Link from "next/link";

interface FriendUser {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
}

interface Conversation {
  id: string;
  lastMessageAt: string | null;
  lastMessagePreview: string | null;
  otherUser: FriendUser | null;
  hasConversation: boolean;
}

export default function MessagesPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/messages")
      .then((r) => r.json())
      .then((json) => setConversations(json.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Container size="sm" py="xl">
        <Center><Loader /></Center>
      </Container>
    );
  }

  const existing = conversations.filter((c) => c.hasConversation);
  const available = conversations.filter((c) => !c.hasConversation);

  return (
    <Container size="sm" py="xl">
      <Title order={2} mb="lg">Messages</Title>

      {conversations.length === 0 ? (
        <Center py="xl">
          <Stack align="center" gap="sm">
            <Inbox size={48} style={{ opacity: 0.3 }} />
            <Text c="dimmed" ta="center">No conversations yet</Text>
            <Text c="dimmed" size="sm" ta="center">
              Follow someone to start recommending movies!
            </Text>
          </Stack>
        </Center>
      ) : (
        <Stack gap="xs">
          {existing.length > 0 && (
            <>
              <Text size="xs" fw={600} c="dimmed" px="sm" style={{ letterSpacing: 1, textTransform: "uppercase" }}>
                Conversations
              </Text>
              {existing.map((conv) => (
                <Paper
                  key={conv.id}
                  p="sm"
                  radius="md"
                  component={Link}
                  href={`/messages/${conv.otherUser?.id || ""}`}
                  style={{
                    cursor: "pointer",
                    textDecoration: "none",
                    background: "var(--mantine-color-gray-8)",
                    transition: "background 0.15s",
                  }}
                >
                  <Group gap="sm" wrap="nowrap">
                    <Avatar
                      src={conv.otherUser?.avatarUrl}
                      alt={conv.otherUser?.displayName}
                      size="md"
                      radius="xl"
                      color="violet"
                    >
                      {conv.otherUser?.displayName?.charAt(0) || "?"}
                    </Avatar>
                    <Stack gap={0} style={{ flex: 1 }} miw={0}>
                      <Group justify="space-between" wrap="nowrap">
                        <Text size="sm" fw={600} truncate>
                          {conv.otherUser?.displayName || "Unknown"}
                        </Text>
                        <Text size="xs" c="dimmed" style={{ whiteSpace: "nowrap" }}>
                          {formatRelativeTime(conv.lastMessageAt || "")}
                        </Text>
                      </Group>
                      <Text size="xs" c="dimmed" truncate lineClamp={1}>
                        {conv.lastMessagePreview || "No messages"}
                      </Text>
                    </Stack>
                  </Group>
                </Paper>
              ))}
            </>
          )}

          {available.length > 0 && (
            <>
              <Text size="xs" fw={600} c="dimmed" px="sm" pt={existing.length > 0 ? "md" : 0} style={{ letterSpacing: 1, textTransform: "uppercase" }}>
                People You Follow
              </Text>
              {available.map((user) => (
                <Paper
                  key={user.id}
                  p="sm"
                  radius="md"
                  component={Link}
                  href={`/messages/${user.otherUser?.id || ""}`}
                  style={{
                    cursor: "pointer",
                    textDecoration: "none",
                    background: "var(--mantine-color-gray-8)",
                    transition: "background 0.15s",
                  }}
                >
                  <Group gap="sm" wrap="nowrap">
                    <Avatar
                      src={user.otherUser?.avatarUrl}
                      alt={user.otherUser?.displayName}
                      size="md"
                      radius="xl"
                      color="violet"
                    >
                      {user.otherUser?.displayName?.charAt(0) || "?"}
                    </Avatar>
                    <Stack gap={0} style={{ flex: 1 }} miw={0}>
                      <Text size="sm" fw={600} truncate>
                        {user.otherUser?.displayName || "Unknown"}
                      </Text>
                      <Text size="xs" c="dimmed" truncate>@{user.otherUser?.username || ""}</Text>
                    </Stack>
                    <Badge size="sm" variant="light" color="violet">
                      Start Chat
                    </Badge>
                  </Group>
                </Paper>
              ))}
            </>
          )}
        </Stack>
      )}
    </Container>
  );
}

function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "now";
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;
  return date.toLocaleDateString();
}
