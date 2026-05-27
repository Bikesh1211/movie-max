import { Box, Skeleton, Stack } from "@mantine/core";

interface FeedSkeletonProps {
  count?: number;
}

export function FeedSkeleton({ count = 3 }: FeedSkeletonProps) {
  return (
    <Stack gap="md" px="md" py="md">
      {Array.from({ length: count }).map((_, i) => (
        <Box key={i} className="animate-shimmer" style={{ borderRadius: 12, padding: 16 }}>
          <Stack gap="sm">
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <Skeleton circle height={36} />
              <Skeleton height={14} width={120} />
            </div>
            <Skeleton height={180} radius="md" />
            <Skeleton height={14} width="80%" />
            <Skeleton height={14} width="60%" />
          </Stack>
        </Box>
      ))}
    </Stack>
  );
}

export function MovieDetailSkeleton() {
  return (
    <Box>
      <Skeleton height={400} radius={0} />
      <Box px="md" py="lg">
        <Stack gap="sm">
          <Skeleton height={32} width="60%" />
          <Skeleton height={16} width="40%" />
          <Skeleton height={100} />
          <div style={{ display: "flex", gap: 8 }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} circle height={64} />
            ))}
          </div>
        </Stack>
      </Box>
    </Box>
  );
}

export function GridSkeleton({ columns = 4, count = 8 }: { columns?: number; count?: number }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gap: 16,
        padding: 16,
      }}
    >
      {Array.from({ length: count }).map((_, i) => (
        <Stack key={i} gap="xs">
          <Skeleton height={200} radius="md" />
          <Skeleton height={14} width="80%" />
          <Skeleton height={12} width="50%" />
        </Stack>
      ))}
    </div>
  );
}
