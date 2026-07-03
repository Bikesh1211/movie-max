import { Container, Skeleton, Stack, Group } from "@mantine/core";

export default function RootLoading() {
  return (
    <Container size="xl" py="lg">
      <Stack gap="lg">
        <Skeleton height={420} radius="md" />
        <Group gap="md">
          <Skeleton height={200} width="32%" radius="md" />
          <Skeleton height={200} width="32%" radius="md" />
          <Skeleton height={200} width="32%" radius="md" />
        </Group>
        <Skeleton height={200} radius="md" />
      </Stack>
    </Container>
  );
}
