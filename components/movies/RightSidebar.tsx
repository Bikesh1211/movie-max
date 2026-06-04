"use client";

import { Box, Text, Group, Badge, Paper, Divider } from "@mantine/core";
import { Star, Bookmark, Heart, MessageCircle, TrendingUp, Sparkles } from "lucide-react";
import type { SidebarStats } from "@/lib/mock-data";

interface RightSidebarProps {
  stats: SidebarStats;
  genres?: { id: number; name: string }[];
}

export function RightSidebar({ stats, genres }: RightSidebarProps) {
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
      <Paper
        p="md"
        radius="lg"
        style={{
          background: "rgba(20,20,25,0.6)",
          backdropFilter: "blur(16px)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        {/* Community Score */}
        <Box mb="md">
          <Text size="xs" c="dimmed" tt="uppercase" fw={600} mb="sm">
            Community Score
          </Text>
          <Group gap={8}>
            <Box
              style={{
                width: 56,
                height: 56,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background:
                  "conic-gradient(var(--mantine-color-violet-5) 0deg, var(--mantine-color-violet-5) 312deg, rgba(255,255,255,0.06) 312deg)",
              }}
            >
              <Box
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "var(--mantine-color-cineSphereDark-2)",
                }}
              >
                <Text
                  fw={700}
                  size="lg"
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
                    fill={s <= 4 ? "var(--mantine-color-yellow-5)" : "none"}
                    color="var(--mantine-color-yellow-5)"
                  />
                ))}
              </Group>
              <Text size="xs" c="dimmed">Based on {stats.watchlistCount} ratings</Text>
            </Box>
          </Group>
        </Box>

        <Divider style={{ borderColor: "rgba(255,255,255,0.06)" }} mb="md" />

        {/* Stats */}
        <Stack gap="sm">
          <StatRow icon={<Bookmark size={14} />} label="Watchlist" value={formatCount(stats.watchlistCount)} />
          <StatRow icon={<Heart size={14} />} label="Likes" value={formatCount(stats.likeCount)} />
          <StatRow icon={<MessageCircle size={14} />} label="Discussions" value={formatCount(stats.discussionCount)} />
          <StatRow icon={<TrendingUp size={14} />} label="Trending Rank" value={`#${stats.trendingRank}`} />
        </Stack>

        {genres && genres.length > 0 && (
          <>
            <Divider style={{ borderColor: "rgba(255,255,255,0.06)" }} my="md" />
            <Box>
              <Text size="xs" c="dimmed" tt="uppercase" fw={600} mb="sm">
                Similar Genres
              </Text>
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

        {/* AI Badge */}
        <Divider style={{ borderColor: "rgba(255,255,255,0.06)" }} my="md" />
        <Group gap={6}>
          <Sparkles size={14} color="var(--mantine-color-violet-5)" />
          <Text size="xs" c="dimmed">AI-powered recommendations available</Text>
        </Group>
      </Paper>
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
