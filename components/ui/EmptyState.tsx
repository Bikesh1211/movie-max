import { Button, Center, Stack, Text, Title } from "@mantine/core";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  message: string;
  actionLabel?: string;
  actionHref?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  message,
  actionLabel,
  actionHref,
}: EmptyStateProps) {
  return (
    <Center py="xl" style={{ minHeight: 300 }}>
      <Stack align="center" gap="md" px="xl">
        <Icon
          size={48}
          style={{
            color: "var(--mantine-color-gray-6)",
            opacity: 0.5,
          }}
        />
        <Title order={3} ta="center">
          {title}
        </Title>
        <Text ta="center" c="dimmed" maw={400}>
          {message}
        </Text>
        {actionLabel && actionHref && (
          <Button
            component={Link}
            href={actionHref}
            variant="gradient"
            gradient={{ from: "#7c3aed", to: "#ec4899", deg: 135 }}
            size="md"
            radius="xl"
            mt="sm"
          >
            {actionLabel}
          </Button>
        )}
      </Stack>
    </Center>
  );
}
