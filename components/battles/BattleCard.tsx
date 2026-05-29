"use client";

import { Avatar, Badge, Box, Group, Paper, Text } from "@mantine/core";
import Link from "next/link";
import { Swords } from "lucide-react";
import type { BattleSummary } from "@/lib/types";

interface BattleCardProps {
  battle: BattleSummary;
}

export function BattleCard({ battle }: BattleCardProps) {
  return (
    <Paper
      component={Link}
      href={`/battles/${battle.id}`}
      p="md"
      radius="lg"
      withBorder
      style={{
        display: "block",
        cursor: "pointer",
        transition: "transform 0.2s, box-shadow 0.2s",
        textDecoration: "none",
        color: "inherit",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = "0 8px 30px rgba(0,0,0,0.15)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <Group gap="sm" wrap="nowrap" align="flex-start">
        <Box
          style={{
            width: 40,
            height: 40,
            borderRadius: "var(--mantine-radius-lg)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "linear-gradient(135deg, #7c3aed, #ec4899)",
            flexShrink: 0,
          }}
        >
          <Swords size={20} color="white" />
        </Box>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Text fw={600} lineClamp={1}>{battle.title}</Text>
          {battle.description && (
            <Text size="sm" c="dimmed" lineClamp={2} mt={2}>{battle.description}</Text>
          )}
          <Group gap="xs" mt="xs">
            <Avatar src={battle.creatorAvatarUrl} size={20} radius="xl" color="violet">
              {battle.creatorDisplayName.charAt(0)}
            </Avatar>
            <Text size="xs" c="dimmed">{battle.creatorUsername}</Text>
            <Badge size="sm" variant="light" color="violet">{battle.matchupCount} matchups</Badge>
            <Badge size="sm" variant="light" color="gray">{battle.totalVotes} votes</Badge>
            {battle.isExpired ? (
              <Badge size="sm" color="red" variant="filled">Closed</Badge>
            ) : (
              <Badge size="sm" color="green" variant="filled">Active</Badge>
            )}
          </Group>
        </div>
      </Group>
    </Paper>
  );
}
