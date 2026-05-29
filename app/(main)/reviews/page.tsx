"use client";

import { Box, Text } from "@mantine/core";
import { ReviewsFeedTab } from "@/components/feed/ReviewsFeedTab";

export default function ReviewsPage() {
  return (
    <Box>
      <Box px="md" pt="md" pb={0}>
        <Text
          fw={700}
          size="xl"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Reviews
        </Text>
        <Text size="sm" c="dimmed" mt={2}>
          See what everyone is saying about the latest movies
        </Text>
      </Box>
      <ReviewsFeedTab />
    </Box>
  );
}
