"use client";

import {
  ActionIcon,
  Avatar,
  Box,
  Button,
  Card,
  Grid,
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
  MessageCircle,
  Plus,
  Settings,
  Share2,
} from "lucide-react";

import { VerifiedBadge } from "@/components/shared/VerifiedBadge";
import { EmptyState } from "@/components/ui/EmptyState";

const MOCK_USER = {
  username: "cinephile42",
  displayName: "Alex Chen",
  bio: "Film enthusiast. Stories are what make us human. 🎬",
  avatar: "https://picsum.photos/seed/alex/200/200",
  banner: "https://picsum.photos/seed/banner/1200/400",
  isCreator: true,
  stats: {
    watched: 142,
    reviews: 89,
    followers: 12400,
    following: 843,
  },
  links: [{ label: "Letterboxd", url: "https://letterboxd.com" }],
};

export default function ProfilePage() {
  return (
    <Box maw={960} mx="auto">
      {/* Banner */}
      <Box
        style={{
          height: 240,
          overflow: "hidden",
          position: "relative",
        }}
      >
        <Image
          src={MOCK_USER.banner}
          alt="Profile banner"
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        <Box
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, var(--mantine-color-body) 0%, transparent 60%)",
          }}
        />
      </Box>

      {/* Profile Header */}
      <Box px="md" style={{ marginTop: -60, position: "relative", zIndex: 1 }}>
        <Paper p="lg" radius="lg" style={{ background: "var(--mantine-color-cineSphereDark-1)" }}>
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
            <Avatar
              src={MOCK_USER.avatar}
              alt={MOCK_USER.displayName}
              size={120}
              radius="xl"
              style={{
                border: "4px solid var(--mantine-color-body)",
                marginTop: -80,
              }}
            />

            <div style={{ flex: 1, minWidth: 200 }}>
              <Group gap="xs" mb={4}>
                <Title order={2} style={{ fontFamily: "var(--font-display)" }}>
                  {MOCK_USER.displayName}
                </Title>
                {MOCK_USER.isCreator && <VerifiedBadge type="creator" />}
              </Group>
              <Text c="dimmed" size="sm">
                @{MOCK_USER.username}
              </Text>
              <Text mt="sm">{MOCK_USER.bio}</Text>
            </div>

            <Group gap="sm">
              <Button
                variant="gradient"
                gradient={{ from: "#7c3aed", to: "#ec4899", deg: 135 }}
                radius="xl"
              >
                Follow
              </Button>
              <ActionIcon variant="subtle" size="lg" radius="xl">
                <Settings size={20} />
              </ActionIcon>
            </Group>
          </div>

          {/* Stats Row */}
          <Grid mt="lg">
            {[
              { label: "Reviews", value: MOCK_USER.stats.reviews },
              { label: "Watched", value: MOCK_USER.stats.watched },
              { label: "Followers", value: formatCount(MOCK_USER.stats.followers) },
              { label: "Following", value: MOCK_USER.stats.following },
            ].map((stat) => (
              <Grid.Col key={stat.label} span={3}>
                <Box ta="center">
                  <Text fw={700} size="xl">
                    {stat.value}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {stat.label}
                  </Text>
                </Box>
              </Grid.Col>
            ))}
          </Grid>
        </Paper>

        {/* Content Tabs */}
        <Tabs defaultValue="reviews" mt="lg">
          <Tabs.List grow mb="md">
            <Tabs.Tab value="reviews" leftSection={<Edit3 size={16} />}>
              Reviews
            </Tabs.Tab>
            <Tabs.Tab value="watchlist" leftSection={<Bookmark size={16} />}>
              Watchlist
            </Tabs.Tab>
            <Tabs.Tab value="likes" leftSection={<Heart size={16} />}>
              Likes
            </Tabs.Tab>
            <Tabs.Tab value="diary" leftSection={<Calendar size={16} />}>
              Diary
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="reviews">
            <EmptyState
              icon={Edit3}
              title="No reviews yet"
              message="Reviews will appear here once written."
            />
          </Tabs.Panel>

          <Tabs.Panel value="watchlist">
            <EmptyState
              icon={Bookmark}
              title="Watchlist is empty"
              message="Saved movies will appear here."
              actionLabel="Discover Movies"
              actionHref="/search"
            />
          </Tabs.Panel>

          <Tabs.Panel value="likes">
            <EmptyState
              icon={Heart}
              title="No likes yet"
              message="Liked content will appear here."
            />
          </Tabs.Panel>

          <Tabs.Panel value="diary">
            <EmptyState
              icon={Calendar}
              title="Diary is empty"
              message="Start tracking the movies you watch."
              actionLabel="Browse Movies"
              actionHref="/search"
            />
          </Tabs.Panel>
        </Tabs>
      </Box>
    </Box>
  );
}

function formatCount(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return count.toString();
}
