"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Modal,
  Text,
  Group,
  Button,
  Avatar,
  Stack,
  TextInput,
  Badge,
  Box,
  Checkbox,
  Paper,
} from "@mantine/core";
import { Users, Search, Play } from "lucide-react";
import { useFriends } from "@/lib/queries/friends";
import { createWatchParty } from "@/lib/queries/watch-party";

interface CreateWatchPartyModalProps {
  opened: boolean;
  onClose: () => void;
  movieTvId: number;
  kind: "movie" | "tv";
  title: string;
  season?: number;
  episode?: number;
}

interface FriendUser {
  id: string;
  displayName: string;
  username: string;
  avatarUrl: string | null;
}

export function CreateWatchPartyModal({
  opened,
  onClose,
  movieTvId,
  kind,
  title,
  season,
  episode,
}: CreateWatchPartyModalProps) {
  const router = useRouter();
  const { data: friends, isLoading: friendsLoading } = useFriends() as {
    data: FriendUser[] | undefined;
    isLoading: boolean;
  };
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);

  const filteredFriends = (friends ?? []).filter((f) =>
    f.displayName.toLowerCase().includes(search.toLowerCase()),
  );

  const toggleFriend = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleCreate = async () => {
    setCreating(true);
    try {
      const party = await createWatchParty({
        movieTvId,
        kind,
        season,
        episode,
        inviteUserIds: selectedIds,
      });
      if (!party?.id) throw new Error("No party ID returned");
      onClose();
      router.push(`/watch-party/${party.id}`);
    } catch (err) {
      console.error("[DEBUG-e1f3] createWatchParty failed:", err);
      setCreating(false);
    }
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Group gap="sm">
          <Users size={20} />
          <Text fw={600}>Start a Watch Party</Text>
        </Group>
      }
      size="md"
      radius="lg"
    >
      <Box mb="md">
        <Paper p="sm" radius="md" style={{ background: "var(--mantine-color-cineSphereDark-2)" }}>
          <Group gap="sm">
            <Box
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                background: "rgba(124,58,237,0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Play size={16} fill="var(--mantine-color-violet-5)" color="var(--mantine-color-violet-5)" />
            </Box>
            <Box style={{ flex: 1, minWidth: 0 }}>
              <Text size="sm" fw={500} truncate>{title}</Text>
              <Text size="xs" c="dimmed">
                {kind === "movie" ? "Movie" : "TV Show"}
                {season && ` · S${season}`}
                {episode && ` E${episode}`}
              </Text>
            </Box>
          </Group>
        </Paper>
      </Box>

      <TextInput
        placeholder="Search friends..."
        leftSection={<Search size={14} />}
        value={search}
        onChange={(e) => setSearch(e.currentTarget.value)}
        mb="sm"
        size="sm"
      />

      {friendsLoading ? (
        <Text size="sm" c="dimmed" py="md" ta="center">Loading friends...</Text>
      ) : filteredFriends.length === 0 ? (
        <Text size="sm" c="dimmed" py="md" ta="center">
          {search ? "No friends match your search" : "No friends yet. Follow some users to invite them!"}
        </Text>
      ) : (
        <Stack gap={4} mb="md" style={{ maxHeight: 300, overflowY: "auto" }}>
          {filteredFriends.map((f) => (
            <Paper
              key={f.id}
              p="xs"
              radius="md"
              style={{
                background: selectedIds.includes(f.id)
                  ? "rgba(124,58,237,0.08)"
                  : "transparent",
                cursor: "pointer",
                border: selectedIds.includes(f.id)
                  ? "1px solid rgba(124,58,237,0.2)"
                  : "1px solid transparent",
                transition: "all 0.15s",
              }}
              onClick={() => toggleFriend(f.id)}
            >
              <Group gap="sm">
                <Checkbox
                  checked={selectedIds.includes(f.id)}
                  onChange={() => toggleFriend(f.id)}
                  size="xs"
                  color="violet"
                />
                <Avatar
                  src={f.avatarUrl}
                  alt={f.displayName}
                  size={32}
                  radius="xl"
                >
                  {f.displayName?.[0]}
                </Avatar>
                <Box style={{ flex: 1, minWidth: 0 }}>
                  <Text size="sm" fw={500} truncate>{f.displayName}</Text>
                  <Text size="xs" c="dimmed">@{f.username}</Text>
                </Box>
              </Group>
            </Paper>
          ))}
        </Stack>
      )}

      <Group justify="space-between" mt="md">
        <Text size="xs" c="dimmed">
          {selectedIds.length} friend{selectedIds.length !== 1 ? "s" : ""} invited
        </Text>
        <Group gap="sm">
          <Button variant="subtle" color="gray" onClick={onClose} size="sm">
            Cancel
          </Button>
          <Button
            variant="filled"
            size="sm"
            radius="md"
            style={{
              background: "linear-gradient(135deg, #7c3aed, #6d28d9)",
            }}
            loading={creating}
            onClick={handleCreate}
          >
            Start Party
          </Button>
        </Group>
      </Group>
    </Modal>
  );
}
