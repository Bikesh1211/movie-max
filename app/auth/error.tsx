"use client";

import { useEffect } from "react";
import { Button, Center, Paper, Stack, Text } from "@mantine/core";

export default function AuthError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error("Auth error:", error);
  }, [error]);

  return (
    <Paper p="lg" radius="lg" bg="var(--mantine-color-cineSphereDark-1)">
      <Stack align="center" gap="md" py="lg">
        <Text c="red" size="sm" fw={600}>
          Something went wrong
        </Text>
        <Text c="dimmed" size="xs" ta="center">
          {error.message || "An unexpected error occurred. Please try again."}
        </Text>
        <Button onClick={() => unstable_retry()} variant="light" color="violet" size="sm">
          Try again
        </Button>
      </Stack>
    </Paper>
  );
}
