"use client";

import { Box, Text } from "@mantine/core";
import { UpcomingFeedTab } from "@/components/feed/UpcomingFeedTab";

export default function UpcomingPage() {
  return (
    <Box>
      <Box px="md" pt="md" pb={0}>
        <Text
          fw={700}
          size="xl"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Upcoming
        </Text>
        <Text size="sm" c="dimmed" mt={2}>
          Movies coming soon to theaters
        </Text>
      </Box>
      <UpcomingFeedTab />
    </Box>
  );
}
