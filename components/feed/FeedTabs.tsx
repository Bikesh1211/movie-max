"use client";

import { Group, SegmentedControl } from "@mantine/core";

export type FeedTab = "following" | "for-you";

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
          { label: "Following", value: "following" },
          { label: "For You", value: "for-you" },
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
