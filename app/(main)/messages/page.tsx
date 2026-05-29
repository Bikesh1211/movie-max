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
} from "@mantine/core";
import { MessageCircle, Inbox } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Conversation {
  id: string;
  lastMessageAt: string;
  lastMessagePreview: string | null;
  otherUser: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string | null;
  } | null;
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

  const router = useRouter();

  if (loading) {
    return (
      <Container size="sm" py="xl">
        <Center><Loader /></Center>
      </Container>
    );
  }

  return (
    <Container size="sm" py="xl">
      <Title order={2} mb="lg">Messages</Title>

      {conversations.length === 0 ? (
        <Center py="xl">
          <Stack align="center" gap="sm">
            <Inbox size={48} style={{ opacity: 0.3 }} />
            <Text c="dimmed" ta="center">No conversations yet</Text>
            <Text c="dimmed" size="sm" ta="center">
              Go to a movie page and recommend it to a friend!
            </Text>
          </Stack>
        </Center>
      ) : (
        <Stack gap="xs">
          {conversations.map((conv) => (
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
                      {formatRelativeTime(conv.lastMessageAt)}
                    </Text>
                  </Group>
                  <Text size="xs" c="dimmed" truncate lineClamp={1}>
                    {conv.lastMessagePreview || "No messages"}
                  </Text>
                </Stack>
              </Group>
            </Paper>
          ))}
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
