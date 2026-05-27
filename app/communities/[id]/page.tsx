"use client";

import { Avatar, Box, Button, Group, Paper, Stack, Text, Title } from "@mantine/core";
import { MessageCircle, Share2, Users } from "lucide-react";

import { EmptyState } from "@/components/ui/EmptyState";
import { ActionBar } from "@/components/shared/ActionBar";

const MOCK_COMMUNITY = {
  id: 1,
  name: "Christopher Nolan Fans",
  description: "Discussing the works of the master of cerebral cinema. From Memento to Oppenheimer, all Nolan topics welcome.",
  members: 12400,
  icon: "CN",
  rules: ["Be respectful", "No spoilers without warning", "Stay on topic"],
};

const MOCK_DISCUSSIONS = [
  {
    id: 1,
    title: "What's your hot take on Tenet?",
    author: "time_inversion",
    replies: 89,
    preview: "I actually think Tenet is Nolan's most misunderstood film...",
  },
  {
    id: 2,
    title: "Interstellar ending explained",
    author: "space_odin",
    replies: 234,
    preview: "Let's break down the tesseract scene and what it really means...",
  },
];

export default function CommunityPage() {
  return (
    <Box maw={720} mx="auto" py="md" px="md">
      <Paper
        p="lg"
        radius="lg"
        style={{
          background: "linear-gradient(135deg, var(--mantine-color-cineSphereDark-1), var(--mantine-color-cineSphereDark-2))",
        }}
      >
        <Group gap="lg">
          <Avatar size={72} radius="lg" color="cineSphereViolet">
            {MOCK_COMMUNITY.icon}
          </Avatar>
          <div style={{ flex: 1 }}>
            <Title order={2} style={{ fontFamily: "var(--font-display)" }}>
              {MOCK_COMMUNITY.name}
            </Title>
            <Group gap="xs" mt={4}>
              <Users size={14} />
              <Text size="sm" c="dimmed">
                {formatCount(MOCK_COMMUNITY.members)} members
              </Text>
            </Group>
          </div>
          <Group>
            <Button
              variant="gradient"
              gradient={{ from: "#7c3aed", to: "#ec4899", deg: 135 }}
              radius="xl"
            >
              Join
            </Button>
            <Button variant="subtle" radius="xl">
              <Share2 size={16} />
            </Button>
          </Group>
        </Group>

        <Text size="sm" c="dimmed" mt="md">
          {MOCK_COMMUNITY.description}
        </Text>

        <details style={{ marginTop: 12 }}>
          <summary style={{ cursor: "pointer", fontSize: 14, color: "var(--mantine-color-dimmed)" }}>
            Rules ({MOCK_COMMUNITY.rules.length})
          </summary>
          <Box component="ul" mt="sm" style={{ paddingLeft: 20 }}>
            {MOCK_COMMUNITY.rules.map((rule) => (
              <Text key={rule} component="li" size="sm" c="dimmed" mb={4}>
                {rule}
              </Text>
            ))}
          </Box>
        </details>
      </Paper>

      <Title order={4} mt="xl" mb="md">
        Discussions
      </Title>

      <Stack gap="sm">
        {MOCK_DISCUSSIONS.map((d) => (
          <Paper key={d.id} p="md" radius="lg" withBorder style={{ cursor: "pointer" }}>
            <Group justify="space-between" mb={4}>
              <Text fw={600}>{d.title}</Text>
              <Text size="xs" c="dimmed">
                {d.replies} replies
              </Text>
            </Group>
            <Text size="sm" c="dimmed" lineClamp={1}>
              {d.preview}
            </Text>
            <Text size="xs" c="dimmed" mt={4}>
              by @{d.author}
            </Text>
          </Paper>
        ))}
      </Stack>
    </Box>
  );
}

function formatCount(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return count.toString();
}
