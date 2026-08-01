import { Box, Group } from "@mantine/core";
import type { PosterCardShape } from "@/components/ui/PosterCard";

/**
 * Placeholders for content that is still in flight.
 *
 * Every one of these mirrors the geometry of the component it stands in
 * for — same widths, same aspect ratios, same gaps — so the swap to real
 * content is a dissolve rather than a jump. Anything that would shift
 * the page when it resolves is a bug in this file.
 */

const ASPECT: Record<PosterCardShape, string> = {
  poster: "2 / 3",
  still: "16 / 9",
};

const WIDTH: Record<PosterCardShape, string> = {
  poster: "var(--cine-poster-width)",
  still: "var(--cine-still-width)",
};

interface RailSkeletonProps {
  shape?: PosterCardShape;
  /** Poster rows caption their cards; title rows don't. */
  withCaption?: boolean;
  /**
   * Off. A page holding twenty reserved rows would otherwise run a
   * hundred and sixty shimmer animations for content nobody has
   * scrolled to yet.
   */
  animated?: boolean;
}

export function RailSkeleton({
  shape = "poster",
  withCaption = false,
  animated = true,
}: RailSkeletonProps) {
  const fill = animated ? "cine-shimmer" : "cine-placeholder";

  return (
    <Box aria-hidden style={{ width: WIDTH[shape] }}>
      <Box
        className={fill}
        style={{ aspectRatio: ASPECT[shape], borderRadius: shape === "still" ? 6 : 14 }}
      />
      {withCaption && (
        <>
          <Box
            className={fill}
            style={{ height: 13, width: "78%", borderRadius: 4, marginTop: 10 }}
          />
          <Box
            className={fill}
            style={{ height: 11, width: "45%", borderRadius: 4, marginTop: 6 }}
          />
        </>
      )}
    </Box>
  );
}

interface RailRowSkeletonProps {
  shape?: PosterCardShape;
  count?: number;
  withCaption?: boolean;
  noGutter?: boolean;
}

/** A whole row — heading included — for routes that render before data. */
export function RailRowSkeleton({
  shape = "still",
  count = 8,
  withCaption = false,
  noGutter = false,
}: RailRowSkeletonProps) {
  const gutter = noGutter ? 0 : "var(--cine-gutter)";

  return (
    <Box aria-hidden style={{ marginBlock: "var(--cine-row-gap)" }}>
      <Box
        className="cine-shimmer"
        style={{
          height: 22,
          width: 210,
          borderRadius: 5,
          marginBottom: 12,
          marginInline: gutter,
        }}
      />
      <Box className="cine-rail" style={{ paddingInline: gutter }}>
        {Array.from({ length: count }, (_, index) => (
          <RailSkeleton key={index} shape={shape} withCaption={withCaption} />
        ))}
      </Box>
    </Box>
  );
}

/**
 * Stands in for the billboard.
 *
 * It reuses the billboard's own `cine-hero` / `cine-hero-body` classes
 * rather than restating the geometry. That matters more than it looks:
 * the real hero carries a negative bottom margin so the first row rides
 * up into its fade, and a stand-in that omitted it would drop the whole
 * page by that margin the moment the hero resolved.
 */
export function HeroSkeleton() {
  return (
    <Box
      aria-hidden
      // `cine-hero` alone — it owns the height, overflow and the negative
      // bottom margin. The body's padding is restated rather than shared,
      // because `cine-hero-body` also sets `height: 100%`, which would
      // override the fixed height and collapse this to its content.
      className="cine-hero"
      style={{
        background:
          "linear-gradient(180deg, var(--cine-layer-2) 0%, var(--cine-layer-1) 60%, transparent 100%)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        padding:
          "var(--cine-header-height) var(--cine-gutter) clamp(80px, 16vh, 190px)",
      }}
    >
      <Box className="cine-shimmer" style={{ height: 20, width: 128, borderRadius: 4 }} />
      <Box
        className="cine-shimmer"
        style={{
          height: "clamp(2.5rem, 6vw, 5rem)",
          width: "min(520px, 70%)",
          borderRadius: 8,
          marginTop: 18,
        }}
      />
      <Box
        className="cine-shimmer"
        style={{ height: 14, width: "min(600px, 80%)", borderRadius: 4, marginTop: 20 }}
      />
      <Box
        className="cine-shimmer"
        style={{ height: 14, width: "min(430px, 60%)", borderRadius: 4, marginTop: 8 }}
      />
      <Group gap={12} mt={28}>
        <Box className="cine-shimmer" style={{ height: 48, width: 132, borderRadius: 4 }} />
        <Box className="cine-shimmer" style={{ height: 48, width: 148, borderRadius: 4 }} />
      </Group>
    </Box>
  );
}

interface GridSkeletonProps {
  count?: number;
  shape?: PosterCardShape;
  /** Fixed track count. Omit to mirror `MediaGrid`'s auto-fill tracks. */
  columns?: number;
}

export function GridSkeleton({ count = 18, shape = "poster", columns }: GridSkeletonProps) {
  return (
    <Box
      aria-hidden
      style={{
        display: "grid",
        gridTemplateColumns: columns
          ? `repeat(${columns}, minmax(0, 1fr))`
          : `repeat(auto-fill, minmax(${WIDTH[shape]}, 1fr))`,
        gap: "clamp(14px, 1.6vw, 26px)",
      }}
    >
      {Array.from({ length: count }, (_, index) => (
        <RailSkeleton key={index} shape={shape} withCaption />
      ))}
    </Box>
  );
}

/** A stack of post-shaped placeholders for the activity surfaces. */
export function FeedSkeleton({ count = 3 }: { count?: number }) {
  return (
    <Box aria-hidden style={{ display: "grid", gap: 16, padding: 16 }}>
      {Array.from({ length: count }, (_, index) => (
        <Box key={index} style={{ display: "grid", gap: 10 }}>
          <Group gap={8}>
            <Box
              className="cine-shimmer"
              style={{ width: 36, height: 36, borderRadius: 999 }}
            />
            <Box
              className="cine-shimmer"
              style={{ height: 13, width: 120, borderRadius: 4 }}
            />
          </Group>
          <Box className="cine-shimmer" style={{ height: 180, borderRadius: 10 }} />
          <Box className="cine-shimmer" style={{ height: 13, width: "80%", borderRadius: 4 }} />
          <Box className="cine-shimmer" style={{ height: 13, width: "60%", borderRadius: 4 }} />
        </Box>
      ))}
    </Box>
  );
}

/** The detail route: billboard, then the two-column facts block. */
export function DetailSkeleton() {
  return (
    <Box aria-hidden>
      <HeroSkeleton />
      <Box
        px="var(--cine-gutter)"
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1fr)",
          gap: "clamp(24px, 4vw, 64px)",
          marginBlock: "clamp(28px, 5vh, 56px)",
        }}
      >
        <Box>
          {[100, 96, 92, 64].map((width, index) => (
            <Box
              key={index}
              className="cine-shimmer"
              style={{ height: 14, width: `${width}%`, borderRadius: 4, marginTop: index && 10 }}
            />
          ))}
        </Box>
        <Box>
          {[70, 54, 62].map((width, index) => (
            <Box
              key={index}
              className="cine-shimmer"
              style={{ height: 13, width: `${width}%`, borderRadius: 4, marginTop: index && 14 }}
            />
          ))}
        </Box>
      </Box>
      <RailRowSkeleton />
    </Box>
  );
}
