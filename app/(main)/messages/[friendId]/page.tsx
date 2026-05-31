"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Container,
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
  ScrollArea,
  Badge,
} from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { ArrowLeft, Search, Film, Send } from "lucide-react";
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

interface MovieResult {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
}

const SUGGESTIONS = [
  { label: "Want to watch this together?", emoji: "🎬" },
  { label: "Have you seen this?", emoji: "🍿" },
  { label: "Great movie!", emoji: "⭐" },
  { label: "You'd love this!", emoji: "🔥" },
  { label: "Check it out!", emoji: "👀" },
  { label: "One of my favorites", emoji: "❤️" },
];

export default function ConversationThreadPage() {
  const params = useParams<{ friendId: string }>();
  const router = useRouter();
  const friendId = params.friendId;
  const [friend, setFriend] = useState<FriendInfo | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch] = useDebouncedValue(searchQuery, 400);
  const [searchResults, setSearchResults] = useState<MovieResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [sending, setSending] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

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

  useEffect(() => {
    if (!debouncedSearch.trim()) {
      setSearchResults([]);
      setSearching(false);
      return;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    setSearching(true);
    fetch(`/api/movies?query=${encodeURIComponent(debouncedSearch)}`)
      .then((r) => r.json())
      .then((json) => {
        setSearchResults((json.data || []).slice(0, 8));
        setSearching(false);
      })
      .catch(() => {
        setSearchResults([]);
        setSearching(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const sendMovie = async (movie: MovieResult) => {
    setSending(true);
    try {
      const body: Record<string, unknown> = { recipientId: friendId, movieId: movie.id };
      if (selectedSuggestion) {
        body.content = selectedSuggestion;
      }
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (json.data) {
        const posterPath = movie.poster_path;
        setMessages((prev) => [
          ...prev,
          {
            ...json.data,
            isMine: true,
            movie: { id: movie.id, title: movie.title, posterPath },
          },
        ]);
        setSearchQuery("");
        setSearchResults([]);
        setSelectedSuggestion(null);
      }
    } catch {}
    setSending(false);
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
      <Box style={{ flex: 1, overflowY: "auto", marginBottom: 8 }}>
        {messages.length === 0 ? (
          <Center py="xl">
            <Stack align="center" gap="sm">
              <Film size={48} style={{ opacity: 0.3 }} />
              <Text c="dimmed" ta="center" size="sm">
                Search a movie below to recommend to {friend?.displayName || "your friend"}!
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

      {/* Suggestion chips */}
      <ScrollArea mb="xs" type="never">
        <Group gap="xs" wrap="nowrap">
          {SUGGESTIONS.map((s) => {
            const active = selectedSuggestion === s.label;
            return (
              <Badge
                key={s.label}
                variant={active ? "filled" : "light"}
                color={active ? "violet" : "gray"}
                size="lg"
                style={{
                  cursor: "pointer",
                  padding: "8px 14px",
                  whiteSpace: "nowrap",
                  borderRadius: 100,
                  transition: "all 0.15s",
                }}
                onClick={() =>
                  setSelectedSuggestion(active ? null : s.label)
                }
              >
                {s.emoji} {s.label}
              </Badge>
            );
          })}
        </Group>
      </ScrollArea>

      {/* Movie search input */}
      <Paper
        p="xs"
        radius="xl"
        style={{ background: "var(--mantine-color-gray-8)", position: "relative" }}
      >
        <Group gap="sm" wrap="nowrap">
          <TextInput
            ref={searchRef}
            placeholder="Search movies to recommend..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.currentTarget.value)}
            variant="unstyled"
            size="sm"
            style={{ flex: 1 }}
          />
          <ActionIcon
            variant="filled"
            color="violet"
            radius="xl"
            loading={sending}
            disabled={!searchQuery.trim()}
          >
            <Search size={18} />
          </ActionIcon>
        </Group>

        {/* Search results dropdown */}
        {(searchResults.length > 0 || searching) && (
          <Paper
            shadow="lg"
            radius="md"
            style={{
              position: "absolute",
              bottom: "100%",
              left: 0,
              right: 0,
              marginBottom: 8,
              background: "var(--mantine-color-cineSphereDark-1)",
              border: "1px solid var(--mantine-color-gray-7)",
              maxHeight: 320,
              overflowY: "auto",
              zIndex: 100,
            }}
          >
            {searching ? (
              <Center py="md"><Loader size="sm" /></Center>
            ) : (
              <Stack gap={2} p={4}>
                {searchResults.map((movie) => (
                  <Paper
                    key={movie.id}
                    p="sm"
                    radius="md"
                    style={{
                      cursor: "pointer",
                      background: "transparent",
                      transition: "background 0.1s",
                    }}
                    onClick={() => sendMovie(movie)}
                  >
                    <Group gap="sm" wrap="nowrap">
                      <Image
                        src={
                          movie.poster_path
                            ? `https://image.tmdb.org/t/p/w92${movie.poster_path}`
                            : undefined
                        }
                        alt={movie.title}
                        w={36}
                        h={54}
                        fit="cover"
                        radius="sm"
                      />
                      <Stack gap={0} style={{ flex: 1 }} miw={0}>
                        <Text size="sm" fw={500} truncate>
                          {movie.title}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {movie.release_date?.slice(0, 4) || ""}
                        </Text>
                      </Stack>
                      <ActionIcon
                        variant="light"
                        color="violet"
                        radius="xl"
                        size="sm"
                      >
                        <Send size={14} />
                      </ActionIcon>
                    </Group>
                  </Paper>
                ))}
              </Stack>
            )}
          </Paper>
        )}
      </Paper>
    </Container>
  );
}

function formatTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
