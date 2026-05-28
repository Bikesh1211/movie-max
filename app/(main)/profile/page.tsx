"use client";

import { useEffect, useState } from "react";
import {
  ActionIcon,
  Avatar,
  Box,
  Button,
  Group,
  Image,
  Paper,
  Stack,
  Tabs,
  Text,
  Title,
} from "@mantine/core";
import {
  Bookmark,
  Calendar,
  Edit3,
  Heart,
  Settings,
} from "lucide-react";

import { VerifiedBadge } from "@/components/shared/VerifiedBadge";
import { EmptyState } from "@/components/ui/EmptyState";

interface UserProfile {
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bannerUrl: string | null;
  bio: string | null;
  isCreator: boolean;
}

function SkeletonBar({ width }: { width: number }) {
  return (
    <Box
      style={{
        height: 20,
        width: `${width}%`,
        borderRadius: 4,
        background: "var(--mantine-color-cineSphereDark-2)",
      }}
    />
  );
}

export default function ProfilePage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/users/me")
      .then((r) => r.json())
      .then((json) => { setUser(json.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Box maw={960} mx="auto">
        <Box style={{ height: 240, background: "var(--mantine-color-cineSphereDark-2)" }} />
        <Box px="md" style={{ marginTop: -60 }}>
          <Paper p="lg" radius="lg" style={{ background: "var(--mantine-color-cineSphereDark-1)" }}>
            <Stack gap="md">
              {[60, 80, 40].map((w, i) => (
                <SkeletonBar key={i} width={w} />
              ))}
            </Stack>
          </Paper>
        </Box>
      </Box>
    );
  }

  if (!user) {
    return <Box ta="center" py="xl"><Text c="dimmed">Sign in to view your profile</Text></Box>;
  }

  return (
    <Box maw={960} mx="auto">
      <Box style={{ height: 240, overflow: "hidden", position: "relative" }}>
        {user.bannerUrl ? (
          <Image src={user.bannerUrl} alt="Profile banner" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <Box style={{ width: "100%", height: "100%", background: "linear-gradient(135deg, var(--mantine-color-cineSphereViolet-8), var(--mantine-color-cineSphereViolet-5))" }} />
        )}
        <Box style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, var(--mantine-color-body) 0%, transparent 60%)" }} />
      </Box>

      <Box px="md" style={{ marginTop: -60, position: "relative", zIndex: 1 }}>
        <Paper p="lg" radius="lg" style={{ background: "var(--mantine-color-cineSphereDark-1)" }}>
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
            <Avatar
              src={user.avatarUrl}
              alt={user.displayName}
              size={120}
              radius="xl"
              style={{ border: "4px solid var(--mantine-color-body)", marginTop: -80 }}
            />
            <div style={{ flex: 1, minWidth: 200 }}>
              <Group gap="xs" mb={4}>
                <Title order={2} style={{ fontFamily: "var(--font-display)" }}>
                  {user.displayName}
                </Title>
                {user.isCreator && <VerifiedBadge type="creator" />}
              </Group>
              <Text c="dimmed" size="sm">@{user.username}</Text>
              {user.bio && <Text mt="sm">{user.bio}</Text>}
            </div>
            <Group gap="sm">
              <Button variant="gradient" gradient={{ from: "#7c3aed", to: "#ec4899", deg: 135 }} radius="xl">
                Follow
              </Button>
              <ActionIcon variant="subtle" size="lg" radius="xl">
                <Settings size={20} />
              </ActionIcon>
            </Group>
          </div>
        </Paper>

        <Tabs defaultValue="reviews" mt="lg">
          <Tabs.List grow mb="md">
            <Tabs.Tab value="reviews" leftSection={<Edit3 size={16} />}>Reviews</Tabs.Tab>
            <Tabs.Tab value="watchlist" leftSection={<Bookmark size={16} />}>Watchlist</Tabs.Tab>
            <Tabs.Tab value="likes" leftSection={<Heart size={16} />}>Likes</Tabs.Tab>
            <Tabs.Tab value="diary" leftSection={<Calendar size={16} />}>Diary</Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="reviews">
            <EmptyState icon={Edit3} title="No reviews yet" message="Reviews will appear here once written." />
          </Tabs.Panel>
          <Tabs.Panel value="watchlist">
            <EmptyState icon={Bookmark} title="Watchlist is empty" message="Saved movies will appear here." actionLabel="Discover Movies" actionHref="/movies" />
          </Tabs.Panel>
          <Tabs.Panel value="likes">
            <EmptyState icon={Heart} title="No likes yet" message="Liked content will appear here." />
          </Tabs.Panel>
          <Tabs.Panel value="diary">
            <EmptyState icon={Calendar} title="Diary is empty" message="Start tracking the movies you watch." actionLabel="Browse Movies" actionHref="/movies" />
          </Tabs.Panel>
        </Tabs>
      </Box>
    </Box>
  );
}
