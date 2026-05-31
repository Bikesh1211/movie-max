"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import {
  Avatar,
  Box,
  Button,
  Group,
  Paper,
  Stack,
  Tabs,
  Text,
  TextInput,
  Badge,
} from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import {
  Users,
  UserCheck,
  Search,
  User,
} from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/ui/EmptyState";
import { VerifiedBadge } from "@/components/shared/VerifiedBadge";

interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
  isCreator: boolean;
  isMutual?: boolean;
  alreadyFollowing?: boolean;
  followerCount?: number;
}

function UserRow({
  user,
  onFollowToggle,
}: {
  user: UserProfile;
  onFollowToggle: (id: string, currentlyFollowing: boolean) => void;
}) {
  const isFollowing = user.alreadyFollowing ?? false;
  const [pending, setPending] = useState(false);

  const handleClick = async () => {
    setPending(true);
    try {
      if (isFollowing) {
        await fetch(`/api/social/follow?followingId=${user.id}`, {
          method: "DELETE",
        });
      } else {
        await fetch("/api/social/follow", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ followingId: user.id }),
        });
      }
      onFollowToggle(user.id, isFollowing);
    } finally {
      setPending(false);
    }
  };

  return (
    <Paper p="sm" radius="md" style={{ background: "var(--mantine-color-cineSphereDark-2)" }}>
      <Group gap="sm" wrap="nowrap">
        <Avatar
          src={user.avatarUrl}
          alt={user.displayName}
          size="md"
          radius="xl"
          color="violet"
          component={Link}
          href={`/profile`}
        >
          {user.displayName.charAt(0)}
        </Avatar>
        <Stack gap={0} style={{ flex: 1 }} miw={0}>
          <Group gap={4} wrap="nowrap">
            <Text
              size="sm"
              fw={600}
              truncate
              component={Link}
              href={`/profile`}
              style={{ textDecoration: "none" }}
            >
              {user.displayName}
            </Text>
            {user.isCreator && <VerifiedBadge type="creator" />}
          </Group>
          <Text size="xs" c="dimmed" truncate>@{user.username}</Text>
          {user.bio && (
            <Text size="xs" c="dimmed" lineClamp={1} mt={2}>
              {user.bio}
            </Text>
          )}
          {user.isMutual && (
            <Badge size="xs" variant="light" color="violet" mt={2}>
              Follows you
            </Badge>
          )}
          {user.followerCount !== undefined && (
            <Text size="xs" c="dimmed" mt={2}>
              {user.followerCount} followers
            </Text>
          )}
        </Stack>
        <Button
          size="xs"
          variant={isFollowing ? "filled" : "light"}
          color={isFollowing ? "green" : "violet"}
          radius="xl"
          loading={pending}
          onClick={handleClick}
        >
          {isFollowing ? "Following" : "Follow"}
        </Button>
      </Group>
    </Paper>
  );
}

export default function FriendsPage() {
  const [activeTab, setActiveTab] = useState<string | null>("followers");
  const [followers, setFollowers] = useState<UserProfile[]>([]);
  const [following, setFollowing] = useState<UserProfile[]>([]);
  const [suggestions, setSuggestions] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch] = useDebouncedValue(searchQuery, 300);

  const fetchFollowers = useCallback(async () => {
    try {
      const res = await fetch("/api/social/followers");
      const json = await res.json();
      if (json.data) setFollowers(json.data);
    } catch {
      setError("Failed to load followers");
    }
  }, []);

  const fetchFollowing = useCallback(async () => {
    try {
      const res = await fetch("/api/social/following");
      const json = await res.json();
      if (json.data) setFollowing(json.data);
    } catch {
      setError("Failed to load following");
    }
  }, []);

  const fetchSuggestions = useCallback(async (query?: string) => {
    try {
      const url = query
        ? `/api/social/suggestions?query=${encodeURIComponent(query)}`
        : "/api/social/suggestions";
      const res = await fetch(url);
      const json = await res.json();
      if (json.data) setSuggestions(json.data);
    } catch {
      setError("Failed to load suggestions");
    }
  }, []);

  const initialLoad = useRef(false);

  useEffect(() => {
    if (initialLoad.current) return;
    initialLoad.current = true;
    setLoading(true);
    Promise.all([fetchFollowers(), fetchFollowing(), fetchSuggestions()])
      .catch(() => setError("Something went wrong"))
      .finally(() => setLoading(false));
  }, [fetchFollowers, fetchFollowing, fetchSuggestions]);

  useEffect(() => {
    if (!initialLoad.current) return;
    fetchSuggestions(debouncedSearch || undefined);
  }, [debouncedSearch, fetchSuggestions]);

  const handleFollowToggle = (userId: string, wasFollowing: boolean) => {
    setFollowing((prev) =>
      wasFollowing
        ? prev.filter((u) => u.id !== userId)
        : prev,
    );
    setSuggestions((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, alreadyFollowing: !wasFollowing } : u,
      ),
    );
  };

  const renderTab = (users: UserProfile[], emptyTitle: string, emptyMessage: string) => {
    if (loading) {
      return Array.from({ length: 5 }).map((_, i) => (
        <Paper key={i} p="sm" radius="md" style={{ background: "var(--mantine-color-cineSphereDark-2)" }}>
          <Group gap="sm">
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: "50%",
                background: "var(--mantine-color-cineSphereDark-3)",
              }}
            />
            <Stack gap={4} style={{ flex: 1 }}>
              <div
                style={{
                  height: 14,
                  width: "40%",
                  borderRadius: 4,
                  background: "var(--mantine-color-cineSphereDark-3)",
                }}
              />
              <div
                style={{
                  height: 10,
                  width: "25%",
                  borderRadius: 4,
                  background: "var(--mantine-color-cineSphereDark-3)",
                }}
              />
            </Stack>
            <div
              style={{
                height: 30,
                width: 80,
                borderRadius: 100,
                background: "var(--mantine-color-cineSphereDark-3)",
              }}
            />
          </Group>
        </Paper>
      ));
    }

    if (error) {
      return (
        <Box ta="center" py="xl">
          <Text c="red" size="sm">{error}</Text>
          <Button variant="subtle" color="gray" size="xs" mt="sm" onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </Box>
      );
    }

    if (users.length === 0) {
      return <EmptyState icon={Users} title={emptyTitle} message={emptyMessage} />;
    }

    return (
      <Stack gap="sm">
        {users.map((u) => (
          <UserRow key={u.id} user={u} onFollowToggle={handleFollowToggle} />
        ))}
      </Stack>
    );
  };

  return (
    <Box maw={640} mx="auto" py="md" px="md">
      <Text fw={700} size="xl" mb="lg" style={{ fontFamily: "var(--font-display)" }}>
        Friends
      </Text>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tabs.List grow mb="md">
          <Tabs.Tab value="followers" leftSection={<User size={16} />}>
            Followers {followers.length > 0 && `(${followers.length})`}
          </Tabs.Tab>
          <Tabs.Tab value="following" leftSection={<UserCheck size={16} />}>
            Following {following.length > 0 && `(${following.length})`}
          </Tabs.Tab>
          <Tabs.Tab value="discover" leftSection={<Search size={16} />}>
            Discover
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="followers">
          {renderTab(followers, "No followers yet", "When someone follows you, they'll appear here.")}
        </Tabs.Panel>

        <Tabs.Panel value="following">
          {renderTab(following, "Not following anyone", "Follow users to see their activity in your feed.")}
        </Tabs.Panel>

        <Tabs.Panel value="discover">
          <TextInput
            placeholder="Search by name or username..."
            leftSection={<Search size={16} />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.currentTarget.value)}
            mb="md"
            radius="xl"
            size="sm"
          />
          {renderTab(suggestions, "No suggestions found", searchQuery ? "Try a different search term." : "No users to suggest yet.")}
        </Tabs.Panel>
      </Tabs>
    </Box>
  );
}
