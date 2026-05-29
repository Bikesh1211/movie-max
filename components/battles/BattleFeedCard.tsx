"use client";

import { Avatar, Box, Group, Paper, Text } from "@mantine/core";
import Link from "next/link";
import { Swords } from "lucide-react";
import { ActionBar } from "@/components/shared/ActionBar";
import type { FeedItemBattle } from "@/lib/types";

interface BattleFeedCardProps {
  item: FeedItemBattle;
}

export function BattleFeedCard({ item }: BattleFeedCardProps) {
  return (
    <Paper p="md" radius="lg" withBorder>
      <Group gap="sm" mb="sm">
        <Avatar src={item.avatarUrl} alt={item.displayName} size={32} radius="xl" color="violet">
          {item.displayName.charAt(0)}
        </Avatar>
        <div style={{ flex: 1 }}>
          <Group gap={4}>
            <Text fw={600} size="sm">{item.displayName}</Text>
            <Text size="sm" c="dimmed">·</Text>
            <Text size="sm" c="dimmed">{item.timestamp}</Text>
          </Group>
          <Text size="xs" c="dimmed">created a battle</Text>
        </div>
      </Group>

      <Link href={`/battles/${item.battleId}`} style={{ textDecoration: "none", color: "inherit" }}>
        <Box
          p="md"
          style={{
            borderRadius: "var(--mantine-radius-md)",
            background: "linear-gradient(135deg, rgba(124,58,237,0.1), rgba(236,72,153,0.1))",
            border: "1px solid rgba(124,58,237,0.2)",
            cursor: "pointer",
          }}
        >
          <Group gap="sm">
            <Box
              style={{
                width: 36,
                height: 36,
                borderRadius: "var(--mantine-radius-md)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "linear-gradient(135deg, #7c3aed, #ec4899)",
                flexShrink: 0,
              }}
            >
              <Swords size={18} color="white" />
            </Box>
            <div>
              <Text fw={600} size="sm">{item.battleTitle}</Text>
              <Text size="xs" c="dimmed">{item.matchupCount} matchups · {item.voteCount} votes</Text>
            </div>
          </Group>
        </Box>
      </Link>

      <Box mt="sm">
        <ActionBar
          likes={item.likes}
          comments={item.comments}
          shares={item.shares}
        />
      </Box>
    </Paper>
  );
}
