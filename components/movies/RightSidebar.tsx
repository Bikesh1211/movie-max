"use client";

import { Box, Text, Group, Badge, Paper, Drawer, Button, ActionIcon, Divider } from "@mantine/core";
import { useDisclosure, useMediaQuery } from "@mantine/hooks";
import { Star, Bookmark, Heart, MessageCircle, TrendingUp, Sparkles, Share2, Users, ChevronUp } from "lucide-react";
import type { SidebarStats, CommunityPost } from "@/lib/mock-data";

interface RightSidebarProps {
  stats: SidebarStats;
  genres?: { id: number; name: string }[];
  posts?: CommunityPost[];
  onShare?: () => void;
  onAddToWatchlist?: () => void;
  isInWatchlist?: boolean;
}

export function RightSidebar({
  stats,
  genres,
  posts = [],
  onShare,
  onAddToWatchlist,
  isInWatchlist,
}: RightSidebarProps) {
  const [opened, { open, close }] = useDisclosure(false);
  const isMobile = useMediaQuery("(max-width: 62em)");

  const sidebarContent = (
    <Paper
      p="md"
      radius="lg"
      style={{
        background: "rgba(20,20,25,0.6)",
        backdropFilter: "blur(16px)",
        border: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      <Box mb="md">
        <Text size="xs" c="dimmed" tt="uppercase" fw={600} mb="sm">
          Community Score
        </Text>
        <Group gap={8}>
          <Box
            style={{
              width: 56, height: 56, borderRadius: "50%",
              display: "flex", alignItems: "center", justifyContent: "center",
              background: `conic-gradient(var(--mantine-color-violet-5) 0deg, var(--mantine-color-violet-5) ${(stats.communityScore / 10) * 360}deg, rgba(255,255,255,0.06) ${(stats.communityScore / 10) * 360}deg)`,
            }}
          >
            <Box
              style={{
                width: 46, height: 46, borderRadius: "50%",
                display: "flex", alignItems: "center", justifyContent: "center",
                background: "var(--mantine-color-cineSphereDark-2)",
              }}
            >
              <Text
                fw={700} size="lg"
                style={{
                  background: "linear-gradient(135deg, #7c3aed, #a855f7)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                {stats.communityScore}
              </Text>
            </Box>
          </Box>
          <Box>
            <Group gap={2}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  size={12}
                  fill={s <= Math.round(stats.communityScore / 2) ? "var(--mantine-color-yellow-5)" : "none"}
                  color="var(--mantine-color-yellow-5)"
                />
              ))}
            </Group>
            <Text size="xs" c="dimmed">Based on {formatCount(stats.watchlistCount)} ratings</Text>
          </Box>
        </Group>
      </Box>

      <Divider style={{ borderColor: "rgba(255,255,255,0.06)" }} mb="md" />

      <Stack gap="sm">
        <StatRow icon={<Bookmark size={14} />} label="Watchlist" value={formatCount(stats.watchlistCount)} />
        <StatRow icon={<Heart size={14} />} label="Likes" value={formatCount(stats.likeCount)} />
        <StatRow icon={<MessageCircle size={14} />} label="Discussions" value={formatCount(stats.discussionCount)} />
        <StatRow icon={<TrendingUp size={14} />} label="Trending Rank" value={`#${stats.trendingRank}`} />
      </Stack>

      {onAddToWatchlist && (
        <>
          <Divider style={{ borderColor: "rgba(255,255,255,0.06)" }} my="md" />
          <Button
            fullWidth
            variant={isInWatchlist ? "outline" : "gradient"}
            gradient={{ from: "violet", to: "pink" }}
            radius="md"
            size="sm"
            leftSection={<Bookmark size={14} fill={isInWatchlist ? "currentColor" : "none"} />}
            onClick={onAddToWatchlist}
          >
            {isInWatchlist ? "In Watchlist" : "Add to Watchlist"}
          </Button>
        </>
      )}

      {genres && genres.length > 0 && (
        <>
          <Divider style={{ borderColor: "rgba(255,255,255,0.06)" }} my="md" />
          <Box>
            <Text size="xs" c="dimmed" tt="uppercase" fw={600} mb="sm">Genres</Text>
            <Group gap={4}>
              {genres.map((g) => (
                <Badge
                  key={g.id}
                  variant="outline"
                  radius="xl"
                  size="sm"
                  color="gray"
                  style={{ borderColor: "rgba(255,255,255,0.1)" }}
                >
                  {g.name}
                </Badge>
              ))}
            </Group>
          </Box>
        </>
      )}

      {onShare && (
        <>
          <Divider style={{ borderColor: "rgba(255,255,255,0.06)" }} my="md" />
          <Button
            fullWidth
            variant="subtle"
            color="gray"
            radius="md"
            size="sm"
            leftSection={<Share2 size={14} />}
            onClick={onShare}
          >
            Share
          </Button>
        </>
      )}

      {posts.length > 0 && (
        <>
          <Divider style={{ borderColor: "rgba(255,255,255,0.06)" }} my="md" />
          <Box>
            <Group gap={6} mb="sm">
              <Users size={14} color="var(--mantine-color-violet-5)" />
              <Text size="xs" c="dimmed" tt="uppercase" fw={600}>Community Activity</Text>
            </Group>
            <Stack gap="sm">
              {posts.slice(0, 2).map((post) => (
                <Box
                  key={post.id}
                  style={{
                    padding: "8px 10px",
                    borderRadius: 8,
                    background: "rgba(255,255,255,0.03)",
                  }}
                >
                  <Group gap={6} mb={4}>
                    <Text size="xs" fw={600} lineClamp={1}>{post.user.name}</Text>
                    <Text size="xs" c="dimmed">· {post.timestamp}</Text>
                  </Group>
                  <Text size="xs" c="dimmed" lineClamp={2}>{post.content}</Text>
                </Box>
              ))}
            </Stack>
          </Box>
        </>
      )}

      <Divider style={{ borderColor: "rgba(255,255,255,0.06)" }} my="md" />
      <Group gap={6}>
        <Sparkles size={14} color="var(--mantine-color-violet-5)" />
        <Text size="xs" c="dimmed">AI-powered recommendations</Text>
      </Group>
    </Paper>
  );

  if (isMobile) {
    return (
      <>
        <Box style={{ position: "fixed", bottom: "calc(56px + env(safe-area-inset-bottom, 8px) + 80px + 16px)", right: 16, zIndex: 950 }}>
          <ActionIcon
            variant="filled"
            size="xl"
            radius="xl"
            onClick={open}
            style={{
              background: "linear-gradient(135deg, #7c3aed, #a855f7)",
              boxShadow: "0 4px 20px rgba(124,58,237,0.4)",
            }}
          >
            <ChevronUp size={20} />
          </ActionIcon>
        </Box>
        <Drawer
          opened={opened}
          onClose={close}
          position="bottom"
          size="auto"
          styles={{
            inner: { maxHeight: "85vh", borderTopLeftRadius: 20, borderTopRightRadius: 20 },
          }}
        >
          <Box
            style={{
              background: "#12121a",
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              padding: 16,
              maxHeight: "80vh",
              overflowY: "auto",
            }}
          >
            <Group justify="center" mb="md">
              <Box
                style={{
                  width: 40,
                  height: 4,
                  borderRadius: 2,
                  background: "rgba(255,255,255,0.15)",
                }}
              />
            </Group>
            {sidebarContent}
          </Box>
        </Drawer>
      </>
    );
  }

  return (
    <Box
      visibleFrom="lg"
      style={{
        width: 280,
        flexShrink: 0,
        position: "sticky",
        top: 24,
        alignSelf: "flex-start",
        maxHeight: "calc(100vh - 48px)",
        overflowY: "auto",
      }}
    >
      {sidebarContent}
    </Box>
  );
}

function StatRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Group justify="space-between">
      <Group gap={8}>
        <Box c="dimmed">{icon}</Box>
        <Text size="sm">{label}</Text>
      </Group>
      <Text size="sm" fw={600}>{value}</Text>
    </Group>
  );
}

function formatCount(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

function Stack({ children, gap }: { children: React.ReactNode; gap?: string }) {
  return (
    <Box style={{ display: "flex", flexDirection: "column", gap }}>
      {children}
    </Box>
  );
}
