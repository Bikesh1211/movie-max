import { Paper, Skeleton, Stack } from "@mantine/core";

export default function AuthLoading() {
  return (
    <Paper p="lg" radius="lg" bg="var(--mantine-color-cineSphereDark-1)">
      <Stack gap="md">
        <Skeleton height={24} width="60%" mx="auto" />
        <Skeleton height={40} radius="md" />
        <Skeleton height={40} radius="md" />
        <Skeleton height={24} width="40%" mx="auto" />
        <Skeleton height={48} radius="md" />
        <Skeleton height={48} radius="md" />
        <Skeleton height={44} radius="xl" />
        <Skeleton height={20} width="50%" mx="auto" />
      </Stack>
    </Paper>
  );
}
