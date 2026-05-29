"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Container,
  Title,
  Text,
  Stack,
  Paper,
  Avatar,
  Group,
  TextInput,
  Button,
  Loader,
  Center,
  ActionIcon,
  Image,
  Box,
} from "@mantine/core";
import { ArrowLeft, Send, Film } from "lucide-react";
import Link from "next/link";

interface Message {
  id: string;
  senderId: string;
  type: "movie" | "text";
  movieId: number | null;
  content: string | null;
  createdAt: string;
  isMine: boolean;
  movie: { id: number; title: string; posterPath: string | null } | null;
}

interface FriendInfo {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
}

export default function ConversationThreadPage() {
  const params = useParams<{ friendId: string }>();
  const router = useRouter();
  const friendId = params.friendId;
  const [friend, setFriend] = useState<FriendInfo | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [textInput, setTextInput] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!friendId) return;
    fetch(`/api/messages/${friendId}`)
      .then((r) => r.json())
      .then((json) => {
        if (json.data) {
          setFriend(json.data.friend);
          setMessages(json.data.messages || []);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [friendId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendText = async () => {
    if (!textInput.trim()) return;
    setSending(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipientId: friendId, content: textInput.trim() }),
      });
      const json = await res.json();
      if (json.data) {
        setMessages((prev) => [
          ...prev,
          { ...json.data, isMine: true, movie: null },
        ]);
        setTextInput("");
      }
    } catch {}
    setSending(false);
  };

  const sendMovie = (movie: { id: number; title: string }) => {
    // Called from movie detail page — navigates here first then sends
    fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipientId: friendId, movieId: movie.id }),
    })
      .then((r) => r.json())
      .then((json) => {
        if (json.data) {
          setMessages((prev) => [
            ...prev,
            { ...json.data, isMine: true, movie: { id: movie.id, title: movie.title, posterPath: null } },
          ]);
        }
      })
      .catch(() => {});
  };

  if (loading) {
    return (
      <Container size="sm" py="xl">
        <Center><Loader /></Center>
      </Container>
    );
  }

  return (
    <Container size="sm" py="md" style={{ height: "100dvh", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <Group mb="md" gap="sm">
        <ActionIcon
          variant="subtle"
          color="gray"
          onClick={() => router.push("/messages")}
          size="lg"
        >
          <ArrowLeft size={20} />
        </ActionIcon>
        <Avatar
          src={friend?.avatarUrl}
          alt={friend?.displayName}
          size="sm"
          radius="xl"
          color="violet"
        >
          {friend?.displayName?.charAt(0) || "?"}
        </Avatar>
        <div>
          <Text fw={600} size="sm">{friend?.displayName || "Unknown"}</Text>
          <Text size="xs" c="dimmed">@{friend?.username || ""}</Text>
        </div>
      </Group>

      {/* Messages list */}
      <Box style={{ flex: 1, overflowY: "auto", marginBottom: 12 }}>
        {messages.length === 0 ? (
          <Center py="xl">
            <Stack align="center" gap="sm">
              <Film size={48} style={{ opacity: 0.3 }} />
              <Text c="dimmed" ta="center" size="sm">
                Send a movie recommendation to start the conversation!
              </Text>
            </Stack>
          </Center>
        ) : (
          <Stack gap="sm">
            {messages.map((msg) => (
              <Group
                key={msg.id}
                justify={msg.isMine ? "flex-end" : "flex-start"}
              >
                <Paper
                  p="sm"
                  radius="lg"
                  style={{
                    maxWidth: "80%",
                    background: msg.isMine
                      ? "var(--mantine-color-violet-8)"
                      : "var(--mantine-color-gray-8)",
                  }}
                >
                  {msg.type === "movie" && msg.movie ? (
                    <Stack gap="xs">
                      <Group gap="sm" wrap="nowrap">
                        <Image
                          src={
                            msg.movie.posterPath
                              ? `https://image.tmdb.org/t/p/w92${msg.movie.posterPath}`
                              : null
                          }
                          alt={msg.movie.title}
                          w={40}
                          h={60}
                          fit="cover"
                          radius="sm"
                        />
                        <Stack gap={0}>
                          <Text size="sm" fw={600}>
                            {msg.movie.title}
                          </Text>
                          <Button
                            component={Link}
                            href={`/movies/${msg.movie.id}`}
                            size="compact-xs"
                            variant="light"
                            color="violet"
                            mt={4}
                          >
                            View Movie
                          </Button>
                        </Stack>
                      </Group>
                      {msg.content && (
                        <Text size="xs" c="dimmed">{msg.content}</Text>
                      )}
                    </Stack>
                  ) : (
                    <Text size="sm">{msg.content}</Text>
                  )}
                  <Text
                    size="xs"
                    c={msg.isMine ? "violet.2" : "dimmed"}
                    ta="right"
                    mt={4}
                  >
                    {formatTime(msg.createdAt)}
                  </Text>
                </Paper>
              </Group>
            ))}
            <div ref={bottomRef} />
          </Stack>
        )}
      </Box>

      {/* Input */}
      <Paper
        p="xs"
        radius="xl"
        style={{ background: "var(--mantine-color-gray-8)" }}
      >
        <Group gap="sm" wrap="nowrap">
          <TextInput
            placeholder="Type a message..."
            value={textInput}
            onChange={(e) => setTextInput(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendText();
              }
            }}
            variant="unstyled"
            size="sm"
            style={{ flex: 1 }}
          />
          <ActionIcon
            variant="filled"
            color="violet"
            radius="xl"
            onClick={sendText}
            loading={sending}
            disabled={!textInput.trim()}
          >
            <Send size={18} />
          </ActionIcon>
        </Group>
      </Paper>
    </Container>
  );
}

function formatTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
