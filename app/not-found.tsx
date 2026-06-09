"use client";

import { Box, Title, Text, Button } from "@mantine/core";
import Link from "next/link";

export default function NotFound() {
  return (
    <Box
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100dvh",
        gap: 12,
        padding: 24,
      }}
    >
      <Title
        order={1}
        size={80}
        style={{ fontFamily: "var(--font-display)", opacity: 0.3 }}
      >
        404
      </Title>
      <Text size="lg" c="dimmed" ta="center">
        This scene doesn&apos;t exist in our script.
      </Text>
      <Button component={Link} href="/" variant="light" color="gray" radius="xl" mt="md">
        Back to Home
      </Button>
    </Box>
  );
}
