"use client";

import { Box, Title, Text, Button } from "@mantine/core";
import { useEffect } from "react";

export default function MainError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Route error:", error);
  }, [error]);

  return (
    <Box
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "60dvh",
        gap: 12,
        padding: 24,
      }}
    >
      <Title order={3} c="dimmed">
        Something went wrong
      </Title>
      <Text size="sm" c="dimmed" ta="center" maw={400}>
        We hit a glitch. It&apos;s probably temporary.
      </Text>
      <Button onClick={reset} variant="light" color="gray" radius="xl" mt="md">
        Try again
      </Button>
    </Box>
  );
}
