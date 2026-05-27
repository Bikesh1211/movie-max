"use client";

import { Box, Stack } from "@mantine/core";

import { FeedTabs, type FeedTab } from "@/components/feed/FeedTabs";
import { FeedSkeleton } from "@/components/ui/LoadingSkeleton";

interface FeedContainerProps {
  activeTab: FeedTab;
  onTabChange: (tab: FeedTab) => void;
  isLoading?: boolean;
  children: React.ReactNode;
}

export function FeedContainer({
  activeTab,
  onTabChange,
  isLoading,
  children,
}: FeedContainerProps) {
  return (
    <Box maw={640} mx="auto" py="md">
      <FeedTabs activeTab={activeTab} onTabChange={onTabChange} />

      {isLoading ? (
        <FeedSkeleton count={4} />
      ) : (
        <Stack gap="md" px="md">
          {children}
        </Stack>
      )}
    </Box>
  );
}
