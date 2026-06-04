"use client";

import {
  Box,
  Title,
  Text,
  Group,
  Avatar,
  Stack,
  Paper,
  Loader,
  Center,
  Badge,
} from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { Trophy, Target } from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/queries/client";

interface LeaderboardEntry {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  totalScore: number;
  predictionCount: number;
}

export default function LeaderboardPage() {
  const { data: entries, isLoading } = useQuery({
    queryKey: ["predictions", "leaderboard"],
    queryFn: () =>
      api<{ data: LeaderboardEntry[] }>("/api/predictions/leaderboard"),
    select: (res) => res.data,
  });

  return (
    <Box maw={700} mx="auto" py="md" px="md">
      <Group gap="sm" mb="lg">
        <Box
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: "linear-gradient(135deg, #fbbf24, #f59e0b)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Trophy size={18} color="white" />
        </Box>
        <Title order={2} style={{ fontFamily: "var(--font-display)" }}>
          Prediction Leaderboard
        </Title>
        <Link
          href="/predictions"
          style={{
            fontSize: 14,
            color: "var(--mantine-color-dimmed)",
            marginLeft: "auto",
          }}
        >
          Back to predictions
        </Link>
      </Group>

      {isLoading && (
        <Center py="xl">
          <Loader />
        </Center>
      )}

      {!isLoading && (!entries || entries.length === 0) && (
        <Center py="xl">
          <Stack align="center" gap="xs">
            <Target size={32} color="var(--mantine-color-dimmed)" />
            <Text c="dimmed">No predictions have been scored yet</Text>
            <Text size="sm" c="dimmed">
              Make predictions on upcoming movies to climb the leaderboard
            </Text>
          </Stack>
        </Center>
      )}

      {!isLoading && entries && entries.length > 0 && (
        <Stack gap="sm">
          {entries.map((entry, i) => (
            <Paper
              key={entry.userId}
              p="sm"
              radius="md"
              style={{
                border: "1px solid rgba(255,255,255,0.06)",
                background:
                  i === 0
                    ? "linear-gradient(135deg, rgba(251,191,36,0.1), rgba(245,158,11,0.05))"
                    : "rgba(255,255,255,0.02)",
              }}
            >
              <Group gap="md">
                <Box
                  w={36}
                  ta="center"
                  style={{ flexShrink: 0 }}
                >
                  {i === 0 && <Trophy size={22} color="#f59e0b" />}
                  {i === 1 && <Text size="lg" c="gray.5" fw={700}>2</Text>}
                  {i === 2 && <Text size="lg" c="gray.5" fw={700}>3</Text>}
                  {i > 2 && (
                    <Text size="sm" c="dimmed" fw={600}>
                      {i + 1}
                    </Text>
                  )}
                </Box>

                <Avatar
                  src={entry.avatarUrl}
                  alt={entry.displayName}
                  size="md"
                  radius="xl"
                >
                  {entry.displayName[0]}
                </Avatar>

                <Box style={{ flex: 1 }}>
                  <Text size="sm" fw={600}>
                    {entry.displayName}
                  </Text>
                  <Text size="xs" c="dimmed">
                    @{entry.username}
                  </Text>
                </Box>

                <Stack gap={0} align="flex-end">
                  <Text size="lg" fw={700}>
                    {entry.totalScore.toFixed(1)}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {entry.predictionCount} prediction
                    {entry.predictionCount !== 1 ? "s" : ""}
                  </Text>
                </Stack>
              </Group>
            </Paper>
          ))}
        </Stack>
      )}
    </Box>
  );
}
