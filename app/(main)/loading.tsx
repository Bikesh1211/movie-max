import { Box } from "@mantine/core";
import { HeroSkeleton, RailRowSkeleton } from "@/components/ui/Skeletons";

/**
 * The shell every route inside the app falls back to.
 *
 * It mirrors the home page's own geometry — billboard, then rows — so a
 * navigation resolves as a dissolve into content rather than a jump from
 * one layout to a different one.
 */
export default function MainLoading() {
  return (
    <Box component="main" className="cine-full-bleed" pb={40}>
      <HeroSkeleton />
      {Array.from({ length: 3 }, (_, index) => (
        <RailRowSkeleton key={index} />
      ))}
    </Box>
  );
}
