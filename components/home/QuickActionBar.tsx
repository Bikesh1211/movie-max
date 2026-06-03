"use client";

import { Box, Group, Text } from "@mantine/core";
import { Dice1, Flame, Star, Clock, Sparkles, Waves } from "lucide-react";
import Link from "next/link";

const actions = [
  { label: "Pick for Me", icon: Dice1, href: "/pick", color: "#f59e0b" },
  { label: "Trending", icon: Flame, href: "/movies", color: "#ef4444" },
  { label: "Top Rated", icon: Star, href: "/movies?tab=top_rated", color: "#F59E0B" },
  { label: "Upcoming", icon: Clock, href: "/movies?tab=upcoming", color: "#3b82f6" },
  { label: "New & Popular", icon: Sparkles, href: "/explore", color: "#7C3AED" },
  { label: "Movie Surfer", icon: Waves, href: "/surfer", color: "#06b6d4" },
];

export function QuickActionBar() {
  return (
    <Box px="md" maw={1200} mx="auto" mt={20}>
      <Box
        style={{
          overflowX: "auto",
          scrollbarWidth: "none",
        }}
      >
        <Group gap={8} wrap="nowrap">
          {actions.map((item) => (
            <Box
              key={item.label}
              component={Link}
              href={item.href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "12px 22px",
                borderRadius: 999,
                border: "none",
                cursor: "pointer",
                fontSize: 14,
                fontWeight: 600,
                background: "rgba(255,255,255,0.06)",
                color: "rgba(255,255,255,0.8)",
                textDecoration: "none",
                whiteSpace: "nowrap",
                transition: "all 0.2s ease",
                flexShrink: 0,
              }}
            >
              <item.icon size={18} color={item.color} />
              <Text size="sm">{item.label}</Text>
            </Box>
          ))}
        </Group>
      </Box>
    </Box>
  );
}
