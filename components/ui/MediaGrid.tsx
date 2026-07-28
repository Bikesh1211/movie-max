"use client";

import { Box } from "@mantine/core";
import type { MediaCardItem } from "@/lib/media/card-item";
import { PosterCard, type PosterCardShape } from "@/components/ui/PosterCard";

interface MediaGridProps {
  items: MediaCardItem[];
  loading?: boolean;
  shape?: PosterCardShape;
  /** Skeleton count while the first page loads. */
  skeletonCount?: number;
}

/**
 * Responsive poster grid used by search, browse, genre and person
 * pages. Column count comes from `auto-fill` against the shared poster
 * width, so every grid in the app breaks at the same points.
 */
export function MediaGrid({
  items,
  loading = false,
  shape = "poster",
  skeletonCount = 18,
}: MediaGridProps) {
  const minWidth = shape === "still" ? "var(--cine-still-width)" : "var(--cine-poster-width)";

  return (
    <Box
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(auto-fill, minmax(${minWidth}, 1fr))`,
        gap: "clamp(14px, 2vw, 28px)",
        justifyItems: "stretch",
      }}
    >
      {loading && items.length === 0
        ? Array.from({ length: skeletonCount }, (_, index) => (
            <Box key={index} aria-hidden style={{ width: "100%" }}>
              <Box
                className="cine-shimmer"
                style={{
                  aspectRatio: shape === "still" ? "16 / 9" : "2 / 3",
                  borderRadius: 14,
                }}
              />
              <Box
                className="cine-shimmer"
                style={{ height: 12, width: "75%", borderRadius: 4, marginTop: 10 }}
              />
            </Box>
          ))
        : items.map((item) => (
            <PosterCard
              key={`${item.kind}-${item.id}`}
              item={item}
              shape={shape}
              stretch
            />
          ))}
    </Box>
  );
}
