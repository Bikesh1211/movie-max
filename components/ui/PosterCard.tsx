"use client";

import { ActionIcon, Box, Group, Text } from "@mantine/core";
import { Play, Star, X } from "lucide-react";
import Link from "next/link";
import { usePrefetchIntent } from "@/hooks/usePrefetchIntent";
import type { MediaCardItem } from "@/lib/media/card-item";
import { tmdbImage } from "@/lib/tmdb/client";
import { MediaImage } from "@/components/ui/MediaImage";

export type PosterCardShape = "poster" | "still";

interface PosterCardProps {
  item: MediaCardItem;
  shape?: PosterCardShape;
  /** 0–100. Renders the resume bar used by Continue Watching. */
  progress?: number;
  /** Replaces the year/rating line — e.g. "S2 E4 · 22 min left". */
  meta?: string;
  /** Shown when the card can be dismissed from its rail. */
  onRemove?: () => void;
  removeLabel?: string;
  priority?: boolean;
  /** Fill the parent instead of the fixed rail width — used in grids. */
  stretch?: boolean;
}

const SHAPE = {
  poster: {
    width: "var(--cine-poster-width)",
    aspectRatio: "2 / 3",
    sizes: "(max-width: 600px) 40vw, (max-width: 1200px) 20vw, 188px",
  },
  still: {
    width: "var(--cine-still-width)",
    aspectRatio: "16 / 9",
    sizes: "(max-width: 600px) 70vw, (max-width: 1200px) 32vw, 320px",
  },
} as const;

/**
 * The one card the whole app renders content with. Artwork carries the
 * weight; the title sits underneath so rails stay quiet until hovered.
 */
export function PosterCard({
  item,
  shape = "poster",
  progress,
  meta,
  onRemove,
  removeLabel = "Remove",
  priority = false,
  stretch = false,
}: PosterCardProps) {
  const { prefetch, intentProps } = usePrefetchIntent();
  const { width: railWidth, aspectRatio, sizes } = SHAPE[shape];
  const width = stretch ? "100%" : railWidth;
  const isPerson = item.kind === "person";
  const artwork =
    shape === "still"
      ? tmdbImage.backdrop(item.backdropPath, "w780")
      : isPerson
        ? tmdbImage.profile(item.posterPath, "h632")
        : tmdbImage.poster(item.posterPath, "w342");

  const secondary =
    meta ??
    item.subtitle ??
    [item.year, item.rating ? `★ ${item.rating.toFixed(1)}` : null]
      .filter(Boolean)
      .join("  ·  ");

  return (
    <Box style={{ position: "relative", width }}>
      <Box
        component={Link}
        href={item.href}
        prefetch={prefetch}
        {...intentProps}
        aria-label={`${item.title}${item.year ? `, ${item.year}` : ""}`}
        className="cine-lift"
        style={{
          display: "block",
          textDecoration: "none",
          color: "inherit",
          borderRadius: 14,
        }}
      >
        <Box
          style={{
            position: "relative",
            aspectRatio,
            borderRadius: 14,
            overflow: "hidden",
            background: "var(--cine-layer-1)",
            boxShadow: "var(--cine-shadow-card)",
          }}
        >
          <MediaImage
            src={artwork}
            alt=""
            sizes={sizes}
            priority={priority}
            fallbackIcon={isPerson ? "person" : "film"}
          />

          {!isPerson && (
            <Box
              aria-hidden
              data-play-affordance
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background:
                  "linear-gradient(to top, rgba(0,0,0,0.55), rgba(0,0,0,0.05) 55%)",
                opacity: 0,
              }}
            >
              <Box
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 999,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "rgba(255,255,255,0.92)",
                  color: "#08080c",
                }}
              >
                <Play size={18} fill="currentColor" />
              </Box>
            </Box>
          )}

          {typeof progress === "number" && (
            <Box
              style={{
                position: "absolute",
                left: 10,
                right: 10,
                bottom: 10,
                height: 4,
                borderRadius: 999,
                background: "rgba(255,255,255,0.28)",
                overflow: "hidden",
              }}
            >
              <Box
                style={{
                  width: `${Math.min(100, Math.max(2, progress))}%`,
                  height: "100%",
                  background: "var(--cine-accent-soft)",
                }}
              />
            </Box>
          )}
        </Box>

        <Box mt={10}>
          <Text size="sm" fw={600} lineClamp={1} style={{ letterSpacing: "-0.01em" }}>
            {item.title}
          </Text>
          {secondary && (
            <Group gap={5} mt={2} wrap="nowrap" align="center">
              {!meta && !item.subtitle && item.rating ? (
                <>
                  {item.year && (
                    <Text size="xs" c="dimmed">
                      {item.year}
                    </Text>
                  )}
                  <Star size={11} fill="var(--cine-gold)" color="var(--cine-gold)" />
                  <Text size="xs" c="dimmed">
                    {item.rating.toFixed(1)}
                  </Text>
                </>
              ) : (
                <Text size="xs" c="dimmed" lineClamp={1}>
                  {secondary}
                </Text>
              )}
            </Group>
          )}
        </Box>
      </Box>

      {onRemove && (
        <ActionIcon
          onClick={onRemove}
          aria-label={`${removeLabel} — ${item.title}`}
          variant="filled"
          radius="xl"
          size="md"
          style={{
            position: "absolute",
            top: 8,
            right: 8,
            background: "rgba(8,8,12,0.72)",
            backdropFilter: "blur(8px)",
            color: "white",
          }}
        >
          <X size={14} />
        </ActionIcon>
      )}
    </Box>
  );
}
