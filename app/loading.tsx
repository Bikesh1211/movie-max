import { Box } from "@mantine/core";
import { HeroSkeleton, RailRowSkeleton } from "@/components/ui/Skeletons";

/** The root fallback — same shape as the app shell it precedes. */
export default function RootLoading() {
  return (
    <Box>
      <HeroSkeleton />
      <RailRowSkeleton />
      <RailRowSkeleton />
    </Box>
  );
}
