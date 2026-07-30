"use client";

import { ActionIcon, Box, Group, Text, Title } from "@mantine/core";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { MediaCardItem } from "@/lib/media/card-item";
import { PosterCard, type PosterCardShape } from "@/components/ui/PosterCard";
import { TitleCard } from "@/components/ui/TitleCard";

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
}

const SKELETON_COUNT = 8;

/**
 * A horizontally scrolled content row.
 *
 * Scrolling is native (snap + momentum) so touch and trackpad feel
 * right; the arrow buttons and Left/Right keys page through it for
 * mouse and keyboard users. The row hides itself once loaded and empty
 * rather than leaving a titled void.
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
}: MediaRailProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const syncEdges = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setAtStart(el.scrollLeft <= 8);
    setAtEnd(el.scrollLeft >= max - 8);
  }, []);

  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    syncEdges();
    el.addEventListener("scroll", syncEdges, { passive: true });
    const observer = new ResizeObserver(syncEdges);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", syncEdges);
      observer.disconnect();
    };
  }, [syncEdges, items.length, loading]);

  const page = useCallback((direction: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: "smooth" });
  }, []);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        page(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        page(-1);
      }
    },
    [page],
  );

  const hasItems = items.length > 0;
  if (!loading && !hasItems && !emptyState) return null;

  return (
    <Box
      component="section"
      aria-label={title}
      className="cine-rail-shell"
      style={{ position: "relative", marginBlock: "var(--cine-row-gap)" }}
    >
      <Group
        justify="space-between"
        align="flex-end"
        wrap="nowrap"
        px={noGutter ? 0 : "var(--cine-gutter)"}
        mb={14}
      >
        <Box style={{ minWidth: 0 }}>
          <Title order={3} style={{ fontFamily: "var(--font-display)" }}>
            {title}
          </Title>
          {description && (
            <Text size="sm" c="dimmed" mt={2} lineClamp={1}>
              {description}
            </Text>
          )}
        </Box>

        {href && hasItems && (
          <Text
            component={Link}
            href={href}
            size="sm"
            fw={600}
            c="var(--cine-accent-soft)"
            style={{ textDecoration: "none", whiteSpace: "nowrap" }}
          >
            See all →
          </Text>
        )}
      </Group>

      <Box style={{ position: "relative" }}>
        <RailArrow
          side="left"
          disabled={atStart}
          onClick={() => page(-1)}
          title={title}
        />
        <RailArrow
          side="right"
          disabled={atEnd}
          onClick={() => page(1)}
          title={title}
        />

        <Box
          ref={railRef}
          className={variant === "title" ? "cine-rail cine-rail--titles" : "cine-rail"}
          role="group"
          tabIndex={0}
          aria-label={`${title} — use left and right arrow keys to scroll`}
          onKeyDown={handleKeyDown}
          style={{ paddingInline: noGutter ? 0 : "var(--cine-gutter)" }}
        >
          {loading && !hasItems
            ? Array.from({ length: SKELETON_COUNT }, (_, index) => (
                <RailSkeleton
                  key={index}
                  shape={variant === "title" ? "still" : shape}
                />
              ))
            : hasItems
              ? items.map((item, index) => {
                  if (renderCard) {
                    return (
                      <Box key={`${item.kind}-${item.id}`}>
                        {renderCard(item, index)}
                      </Box>
                    );
                  }
                  // People have no landscape artwork — they stay portraits.
                  if (variant === "poster" || item.kind === "person") {
                    return (
                      <PosterCard
                        key={`${item.kind}-${item.id}`}
                        item={item}
                        shape={shape}
                        priority={eager && index < 4}
                      />
                    );
                  }
                  return (
                    <TitleCard
                      key={`${item.kind}-${item.id}`}
                      item={item}
                      priority={eager && index < 4}
                      edge={
                        index === 0
                          ? "start"
                          : index === items.length - 1
                            ? "end"
                            : null
                      }
                    />
                  );
                })
              : null}
        </Box>

        {!loading && !hasItems && emptyState && (
          <Box px={noGutter ? 0 : "var(--cine-gutter)"}>{emptyState}</Box>
        )}
      </Box>
    </Box>
  );
}

function RailArrow({
  side,
  disabled,
  onClick,
  title,
}: {
  side: "left" | "right";
  disabled: boolean;
  onClick: () => void;
  title: string;
}) {
  if (disabled) return null;

  return (
    <ActionIcon
      data-rail-arrow
      onClick={onClick}
      aria-label={`Scroll ${title} ${side}`}
      variant="filled"
      radius="xl"
      size={44}
      style={{
        position: "absolute",
        [side]: "calc(var(--cine-gutter) / 3)",
        top: "38%",
        zIndex: 3,
        background: "rgba(8,8,12,0.72)",
        backdropFilter: "blur(12px)",
        border: "1px solid var(--cine-hairline)",
        color: "white",
      }}
    >
      {side === "left" ? <ChevronLeft size={22} /> : <ChevronRight size={22} />}
    </ActionIcon>
  );
}

function RailSkeleton({ shape }: { shape: PosterCardShape }) {
  const width = shape === "still" ? "var(--cine-still-width)" : "var(--cine-poster-width)";
  const aspectRatio = shape === "still" ? "16 / 9" : "2 / 3";

  return (
    <Box aria-hidden style={{ width }}>
      <Box className="cine-shimmer" style={{ aspectRatio, borderRadius: 14 }} />
      <Box
        className="cine-shimmer"
        style={{ height: 12, width: "78%", borderRadius: 4, marginTop: 10 }}
      />
      <Box
        className="cine-shimmer"
        style={{ height: 10, width: "45%", borderRadius: 4, marginTop: 6 }}
      />
    </Box>
  );
}
