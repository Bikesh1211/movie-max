"use client";

import { useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Box,
  Text,
  Group,
  Button,
  Avatar,
  TextInput,
  Stack,
  Badge,
  ActionIcon,
  Tooltip,
  ScrollArea,
} from "@mantine/core";
import {
  ArrowLeft,
  Users,
  Play,
  Send,
  MessageCircle,
} from "lucide-react";
import { useWatchParty } from "@/hooks/useWatchParty";
import { StreamPlayer } from "@/components/streaming/StreamPlayer";
import type { TMDBTVSeason } from "@/lib/tmdb/types";

interface ParticipantDisplay {
  id: string;
  userId: string;
  status: string;
  joinedAt: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
}

interface MessageDisplay {
  id: string;
  userId: string;
  content: string;
  createdAt: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
}

export default function WatchPartyPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const {
    party,
    participants,
    messages,
    connected,
    partyLoading,
    isHost,
    sendMessage,
    updateStatus,
    broadcastSync,
  } = useWatchParty({ partyId: id });

  const [chatInput, setChatInput] = useState("");
  const [chatOpen, setChatOpen] = useState(true);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const joinedParticipants = participants.filter((p: ParticipantDisplay) => p.status === "joined");
  const invitedParticipants = participants.filter((p: ParticipantDisplay) => p.status === "invited");

  const handleSend = () => {
    if (!chatInput.trim()) return;
    sendMessage(chatInput.trim());
    setChatInput("");
  };

  const handleEndParty = () => {
    updateStatus("ended");
    router.push("/");
  };

  const handleSync = () => {
    broadcastSync({
      type: "host-sync",
      userId: "",
      timestamp: Date.now(),
    });
  };

  const seasonsForPlayer: TMDBTVSeason[] | undefined =
    party?.kind === "tv" && party.season
      ? [
          {
            id: 0,
            season_number: party.season,
            episode_count: 24,
            name: "",
            overview: "",
            poster_path: null,
            air_date: null,
            vote_average: 0,
          },
        ]
      : undefined;

  if (partyLoading) {
    return (
      <Box style={{ height: "100vh", background: "#0a0a0f" }}>
        <Box p="xl">
          <Text c="dimmed">Loading watch party...</Text>
        </Box>
      </Box>
    );
  }

  if (!party) {
    return (
      <Box style={{ height: "100vh", background: "#0a0a0f" }}>
        <Box p="xl">
          <Text c="dimmed">Watch party not found</Text>
          <Button variant="light" mt="md" onClick={() => router.push("/")}>
            Go Home
          </Button>
        </Box>
      </Box>
    );
  }

  console.log("[DEBUG-9b2f] party status:", party.status, "isActive:", party.status === "active", "id:", id);
  const isActive = party.status === "active";

  return (
    <Box
      style={{
        height: "100vh",
        background: "#0a0a0f",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* ─── Top Bar ─── */}
      <Box
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "8px 16px",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          background: "rgba(0,0,0,0.5)",
          backdropFilter: "blur(12px)",
          zIndex: 10,
          flexShrink: 0,
        }}
      >
        <Group gap="sm">
          <ActionIcon
            variant="subtle"
            color="gray"
            onClick={() => router.back()}
          >
            <ArrowLeft size={18} />
          </ActionIcon>
          <Box>
            <Text size="sm" fw={600} style={{ lineHeight: 1.3 }}>
              Watch Party
            </Text>
            <Group gap={4}>
              <Box
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: connected ? "#22c55e" : "#ef4444",
                }}
              />
              <Text size="xs" c="dimmed">
                {connected ? "Connected" : "Disconnected"}
              </Text>
            </Group>
          </Box>
        </Group>

        <Group gap="xs">
          <Group gap={4}>
            {joinedParticipants.slice(0, 4).map((p: ParticipantDisplay) => (
              <Tooltip key={p.userId} label={p.displayName}>
                <Avatar
                  src={p.avatarUrl}
                  alt={p.displayName}
                  size={28}
                  radius="xl"
                >
                  {p.displayName?.[0]}
                </Avatar>
              </Tooltip>
            ))}
            {joinedParticipants.length > 4 && (
              <Avatar size={28} radius="xl" color="gray">
                +{joinedParticipants.length - 4}
              </Avatar>
            )}
          </Group>

          {isHost && (
            <Button
              variant="light"
              color="red"
              size="compact-sm"
              radius="xl"
              onClick={handleEndParty}
            >
              End Party
            </Button>
          )}
        </Group>
      </Box>

      {/* ─── Main Content ─── */}
      <Box
        style={{
          flex: 1,
          display: "flex",
          overflow: "hidden",
        }}
      >
        {/* ─── Player Area ─── */}
        <Box
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            minWidth: 0,
            position: "relative",
          }}
        >
          <Box
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
              background: "#000",
            }}
          >
            {isActive ? (
              <Box
                style={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <StreamPlayer
                  tmdbId={party.movieTvId}
                  kind={party.kind}
                  title="Watch Party"
                  seasons={seasonsForPlayer}
                />
              </Box>
            ) : (
              <Box ta="center" p="xl">
                <Text size="lg" fw={600} c="white">
                  Party {party.status === "ended" ? "ended" : "paused"}
                </Text>
                {isHost && party.status !== "ended" && (
                  <Button
                    variant="light"
                    color="violet"
                    mt="md"
                    onClick={() => updateStatus("active")}
                  >
                    Resume Party
                  </Button>
                )}
              </Box>
            )}
          </Box>

          {/* ─── Sync Bar ─── */}
          {isActive && (
            <Box
              style={{
                padding: "8px 16px",
                borderTop: "1px solid rgba(255,255,255,0.06)",
                background: "rgba(0,0,0,0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexShrink: 0,
              }}
            >
              <Group gap="xs">
                <Play size={14} />
                <Text size="xs" c="dimmed">
                  {joinedParticipants.length} watching
                </Text>
              </Group>
              {isHost && (
                <Button
                  variant="light"
                  color="violet"
                  size="compact-sm"
                  radius="xl"
                  leftSection={<Users size={14} />}
                  onClick={handleSync}
                >
                  Broadcast Sync
                </Button>
              )}
            </Box>
          )}
        </Box>

        {/* ─── Participants + Chat Sidebar ─── */}
        {chatOpen && (
          <Box
            style={{
              width: 320,
              flexShrink: 0,
              borderLeft: "1px solid rgba(255,255,255,0.06)",
              display: "flex",
              flexDirection: "column",
              background: "rgba(0,0,0,0.2)",
            }}
          >
            {/* Participants */}
            <Box
              p="sm"
              style={{
                borderBottom: "1px solid rgba(255,255,255,0.06)",
                flexShrink: 0,
              }}
            >
              <Text size="xs" c="dimmed" tt="uppercase" fw={600} mb="xs">
                Participants ({joinedParticipants.length})
              </Text>
              <Stack gap={4}>
                {joinedParticipants.map((p: ParticipantDisplay) => (
                  <Group key={p.userId} gap="sm">
                    <Avatar
                      src={p.avatarUrl}
                      alt={p.displayName}
                      size={24}
                      radius="xl"
                    >
                      {p.displayName?.[0]}
                    </Avatar>
                    <Box style={{ flex: 1, minWidth: 0 }}>
                      <Text size="xs" fw={500} truncate>
                        {p.displayName}
                        {p.userId === party.hostUserId && (
                          <Badge size="xs" color="violet" ml={4} variant="light">
                            Host
                          </Badge>
                        )}
                      </Text>
                    </Box>
                    <Box
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        background: "#22c55e",
                      }}
                    />
                  </Group>
                ))}
                {invitedParticipants.map((p: ParticipantDisplay) => (
                  <Group key={p.userId} gap="sm" opacity={0.5}>
                    <Avatar size={24} radius="xl" color="gray">
                      ?
                    </Avatar>
                    <Text size="xs" c="dimmed" truncate>
                      Invited user
                    </Text>
                  </Group>
                ))}
              </Stack>
            </Box>

            {/* Chat */}
            <Box
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                minHeight: 0,
              }}
            >
              <Box
                p="sm"
                style={{
                  borderBottom: "1px solid rgba(255,255,255,0.06)",
                  flexShrink: 0,
                }}
              >
                <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
                  Chat
                </Text>
              </Box>

              <ScrollArea style={{ flex: 1 }} p="sm">
                <Stack gap={8}>
                  {(messages as MessageDisplay[]).length === 0 && (
                    <Text size="xs" c="dimmed" ta="center" py="md">
                      No messages yet. Start the conversation!
                    </Text>
                  )}
                  {(messages as MessageDisplay[]).map((msg) => (
                    <Box key={msg.id}>
                      <Group gap={6} mb={2}>
                        <Avatar
                          src={msg.avatarUrl}
                          alt={msg.displayName}
                          size={18}
                          radius="xl"
                        >
                          {msg.displayName?.[0]}
                        </Avatar>
                        <Text size="xs" fw={600}>
                          {msg.displayName}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </Text>
                      </Group>
                      <Text
                        size="sm"
                        style={{ lineHeight: 1.4, marginLeft: 24 }}
                      >
                        {msg.content}
                      </Text>
                    </Box>
                  ))}
                  <div ref={chatEndRef} />
                </Stack>
              </ScrollArea>

              <Box
                p="sm"
                style={{
                  borderTop: "1px solid rgba(255,255,255,0.06)",
                  flexShrink: 0,
                }}
              >
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSend();
                  }}
                >
                  <Group gap={4} align="flex-end">
                    <TextInput
                      value={chatInput}
                      onChange={(e) => setChatInput(e.currentTarget.value)}
                      placeholder="Type a message..."
                      size="xs"
                      style={{ flex: 1 }}
                      radius="md"
                    />
                    <ActionIcon
                      variant="filled"
                      color="violet"
                      size="md"
                      radius="md"
                      type="submit"
                      disabled={!chatInput.trim()}
                    >
                      <Send size={14} />
                    </ActionIcon>
                  </Group>
                </form>
              </Box>
            </Box>
          </Box>
        )}
      </Box>

      {/* ─── Chat Toggle ─── */}
      <ActionIcon
        variant="filled"
        color="violet"
        size="lg"
        radius="xl"
        onClick={() => setChatOpen((v) => !v)}
        style={{
          position: "fixed",
          bottom: 24,
          right: 24,
          zIndex: 100,
          boxShadow: "0 4px 20px rgba(124,58,237,0.4)",
        }}
      >
        <MessageCircle size={20} />
      </ActionIcon>
    </Box>
  );
}
