"use client";

import { Box, Group, Text, Title } from "@mantine/core";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { memo, type ReactNode } from "react";
import type { MediaCardItem } from "@/lib/media/card-item";
import { PosterCard, type PosterCardShape } from "@/components/ui/PosterCard";
import { RailArrow } from "@/components/ui/RailArrow";
import { RailSkeleton } from "@/components/ui/Skeletons";
import { TitleCard } from "@/components/ui/TitleCard";
import { useRailScroll } from "@/hooks/useRailScroll";

interface MediaRailProps {
  title: string;
  items: MediaCardItem[];
  loading?: boolean;
  shape?: PosterCardShape;
  /**
   * "title" renders landscape cards that expand on hover — the default
   * for editorial rows. "poster" keeps the plain portrait card.
   */
  variant?: "title" | "poster";
  /** Renders a "See all" affordance in the header. */
  href?: string;
  /** One-line context under the title. */
  description?: string;
  /** Marks the first few cards as priority — use on the top rail only. */
  eager?: boolean;
  /** Per-item overrides, used by Continue Watching. */
  renderCard?: (item: MediaCardItem, index: number) => ReactNode;
  emptyState?: ReactNode;
  /** When true, lets a parent container handle horizontal padding. */
  noGutter?: boolean;
  /**
   * The row exists but hasn't started loading yet. Renders its full
   * height as inert placeholders so the page doesn't grow underneath the
   * reader when the row finally arrives.
   */
  placeholder?: boolean;
}

const SKELETON_COUNT = 8;

/**
 * A horizontally scrolled content row.
 *
 * Scrolling is native — snap, momentum and rubber-banding all come from
 * the browser — with paging, dragging and keyboard support layered on by
 * `useRailScroll`. The row hides itself once loaded and empty rather
 * than leaving a titled void.
 */
export function MediaRail({
  title,
  items,
  loading = false,
  shape = "poster",
  variant = "title",
  href,
  description,
  eager = false,
  renderCard,
  emptyState,
  noGutter = false,
  placeholder = false,
}: MediaRailProps) {
  const { railProps, page, atStart, atEnd } = useRailScroll();

  const hasItems = items.length > 0;
  const pending = loading || placeholder;
  if (!pending && !hasItems && !emptyState) return null;

  const gutter = noGutter ? 0 : "var(--cine-gutter)";
  const skeletonShape = variant === "title" ? "still" : shape;

  return (
    <Box
      component="section"
      aria-label={title}
      className="cine-rail-shell"
      style={{ position: "relative", marginBlock: "var(--cine-row-gap)" }}
    >
      <Group
        justify="space-between"
        align="baseline"
        wrap="nowrap"
        px={gutter}
        mb={12}
        gap="md"
      >
        <Box style={{ minWidth: 0 }}>
          <Title order={2} className="cine-rail-title">
            {title}
          </Title>
          {description && (
            <Text size="sm" c="dimmed" mt={2} lineClamp={1}>
              {description}
            </Text>
          )}
        </Box>

        {/* Rendered from the start: adding it later nudges the baseline. */}
        {href && (
          <Text
            component={Link}
            href={href}
            size="sm"
            fw={600}
            className="cine-rail-seeall"
            aria-label={`See all in ${title}`}
          >
            See all
            <ChevronRight size={15} aria-hidden />
          </Text>
        )}
      </Group>

      <Box style={{ position: "relative" }}>
        <RailArrow side="left" disabled={atStart} onClick={() => page(-1)} label={title} />
        <RailArrow side="right" disabled={atEnd} onClick={() => page(1)} label={title} />

        <Box
          {...railProps}
          className={variant === "title" ? "cine-rail cine-rail--titles" : "cine-rail"}
          role="group"
          tabIndex={0}
          aria-label={`${title} — use left and right arrow keys to scroll`}
          // Snap points align to the content edge, not the border box.
          style={{ paddingInline: gutter, scrollPaddingInline: gutter }}
        >
          {pending && !hasItems
            ? Array.from({ length: SKELETON_COUNT }, (_, index) => (
                <RailSkeleton
                  key={index}
                  shape={skeletonShape}
                  withCaption={variant !== "title"}
                  animated={!placeholder}
                />
              ))
            : items.map((item, index) => (
                <RailItem
                  key={`${item.kind}-${item.id}`}
                  item={item}
                  index={index}
                  variant={variant}
                  shape={shape}
                  eager={eager}
                  renderCard={renderCard}
                />
              ))}
        </Box>

        {!pending && !hasItems && emptyState && (
          <Box px={gutter}>{emptyState}</Box>
        )}
      </Box>
    </Box>
  );
}

interface RailItemProps {
  item: MediaCardItem;
  index: number;
  variant: "title" | "poster";
  shape: PosterCardShape;
  eager: boolean;
  renderCard?: (item: MediaCardItem, index: number) => ReactNode;
}

/**
 * Memoised so that a rail re-rendering for its own reasons — an edge
 * flag flipping, a parent state change — doesn't re-render every card
 * in the row.
 */
const RailItem = memo(function RailItem({
  item,
  index,
  variant,
  shape,
  eager,
  renderCard,
}: RailItemProps) {
  if (renderCard) return <>{renderCard(item, index)}</>;

  // People have no landscape artwork — they stay portraits.
  if (variant === "poster" || item.kind === "person") {
    return <PosterCard item={item} shape={shape} priority={eager && index < 5} />;
  }

  return <TitleCard item={item} priority={eager && index < 5} />;
});
