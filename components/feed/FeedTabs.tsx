"use client";

import { Group, SegmentedControl } from "@mantine/core";

export type FeedTab = "home" | "reels" | "reviews" | "upcoming";

interface FeedTabsProps {
  activeTab: FeedTab;
  onTabChange: (tab: FeedTab) => void;
}

export function FeedTabs({ activeTab, onTabChange }: FeedTabsProps) {
  return (
    <Group justify="center" py="sm" px="md">
      <SegmentedControl
        value={activeTab}
        onChange={(val) => onTabChange(val as FeedTab)}
        data={[
          { label: "For You", value: "home" },
          { label: "Reels", value: "reels" },
          { label: "Reviews", value: "reviews" },
          { label: "Upcoming", value: "upcoming" },
        ]}
        radius="xl"
        size="sm"
        color="cineSphereViolet"
        styles={{
          root: {
            border: "1px solid var(--mantine-color-cineSphereDark-4)",
            background: "var(--mantine-color-cineSphereDark-1)",
          },
        }}
      />
    </Group>
  );
}
