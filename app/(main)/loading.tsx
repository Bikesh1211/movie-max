import { Container, Skeleton, Stack, Group } from "@mantine/core";

export default function MainLoading() {
  return (
    <Container size="xl" py="lg">
      <Stack gap="lg">
        <Group gap="md">
          <Skeleton height={36} width={160} radius="sm" />
          <Skeleton height={36} width={120} radius="sm" />
          <Skeleton height={36} width={140} radius="sm" />
        </Group>
        <Skeleton height={220} radius="md" />
        <Stack gap="xs">
          <Skeleton height={14} width="90%" />
          <Skeleton height={14} width="75%" />
          <Skeleton height={14} width="85%" />
        </Stack>
        <Group gap="md">
          <Skeleton height={180} width="32%" radius="md" />
          <Skeleton height={180} width="32%" radius="md" />
          <Skeleton height={180} width="32%" radius="md" />
        </Group>
      </Stack>
    </Container>
  );
}
