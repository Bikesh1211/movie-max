"use client";

import { ActionIcon, Box, Group, Text } from "@mantine/core";
import { ChevronDown, Check, Play, Plus, ThumbsUp } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { MediaImage } from "@/components/ui/MediaImage";
import type { MediaCardItem } from "@/lib/media/card-item";
import { genreNames } from "@/lib/tmdb/genres";
import { tmdbImage } from "@/lib/tmdb/client";

/** Netflix-style delay: hovering across a row shouldn't fire every card. */
const HOVER_DELAY_MS = 420;

export interface TitleCardProps {
  item: MediaCardItem;
  /** 0–100 resume bar, when the title is in progress. */
  progress?: number;
  /** Replaces the default meta line, e.g. "S2 E4 · 22 min left". */
  meta?: string;
  onRemove?: () => void;
  removeLabel?: string;
  priority?: boolean;
  /** Shifts the expansion origin so edge cards don't grow off-screen. */
  edge?: "start" | "end" | null;
  inList?: boolean;
  onToggleList?: () => void;
}

/**
 * A landscape title card that expands on hover into a preview panel with
 * the actions and metadata, the way the big streaming rows behave.
 *
 * The expansion is hover- and focus-driven only, and is suppressed
 * entirely on touch devices, where there is no hover to disambiguate a
 * peek from a tap.
 */
export function TitleCard({
  item,
  progress,
  meta,
  onRemove,
  removeLabel = "Remove",
  priority = false,
  edge = null,
  inList = false,
  onToggleList,
}: TitleCardProps) {
  const [expanded, setExpanded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const open = useCallback(() => {
    // Touch browsers synthesise mouseenter on tap; without this guard the
    // panel would flash open on the way to following the link.
    if (!window.matchMedia("(hover: hover)").matches) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setExpanded(true), HOVER_DELAY_MS);
  }, []);

  const close = useCallback(() => {
    clearTimeout(timer.current);
    setExpanded(false);
  }, []);

  const artwork =
    tmdbImage.backdrop(item.backdropPath, "w780") ??
    tmdbImage.poster(item.posterPath, "w342");

  const genres = genreNames(item.genreIds, 3);
  const origin = edge === "start" ? "left center" : edge === "end" ? "right center" : "center";

  return (
    <Box
      className="cine-title-card"
      data-expanded={expanded || undefined}
      onMouseEnter={open}
      onMouseLeave={close}
      onFocusCapture={() => setExpanded(true)}
      onBlurCapture={close}
      style={{
        position: "relative",
        width: "var(--cine-still-width)",
        zIndex: expanded ? 40 : 1,
      }}
    >
      <Box
        style={{
          transformOrigin: origin,
          transform: expanded ? "scale(1.38)" : "scale(1)",
          transition: "transform 300ms var(--cine-ease-spring)",
          borderRadius: 6,
          background: "#141418",
          boxShadow: expanded ? "0 24px 60px rgba(0,0,0,0.8)" : "none",
          overflow: "hidden",
        }}
      >
        <Box
          component={Link}
          href={item.href}
          prefetch={false}
          aria-label={`${item.title}${item.year ? `, ${item.year}` : ""}`}
          style={{ display: "block", textDecoration: "none", color: "inherit" }}
        >
          <Box style={{ position: "relative", aspectRatio: "16 / 9" }}>
            <MediaImage
              src={artwork}
              alt=""
              sizes="(max-width: 600px) 70vw, (max-width: 1200px) 32vw, 320px"
              priority={priority}
            />

            {typeof progress === "number" && (
              <Box
                style={{
                  position: "absolute",
                  left: 8,
                  right: 8,
                  bottom: 6,
                  height: 3,
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.3)",
                  overflow: "hidden",
                }}
              >
                <Box
                  style={{
                    width: `${Math.min(100, Math.max(2, progress))}%`,
                    height: "100%",
                    background: "var(--cine-accent)",
                  }}
                />
              </Box>
            )}
          </Box>
        </Box>

        {/* Revealed by the expansion; hidden from AT and tab order until then. */}
        <Box
          aria-hidden={!expanded}
          inert={!expanded}
          style={{
            display: "grid",
            gridTemplateRows: expanded ? "1fr" : "0fr",
            transition: "grid-template-rows 300ms var(--cine-ease-out)",
          }}
        >
          <Box style={{ overflow: "hidden" }}>
            <Box p={10}>
              <Group justify="space-between" wrap="nowrap" gap={6}>
                <Group gap={6} wrap="nowrap">
                  <ActionIcon
                    component={Link}
                    href={`${item.href}?play=1`}
                    variant="filled"
                    color="gray.0"
                    radius="xl"
                    size={26}
                    aria-label={`Play ${item.title}`}
                    style={{ background: "white", color: "#08080c" }}
                  >
                    <Play size={13} fill="currentColor" />
                  </ActionIcon>

                  {onToggleList && (
                    <ActionIcon
                      onClick={onToggleList}
                      variant="outline"
                      color="gray.0"
                      radius="xl"
                      size={26}
                      aria-label={
                        inList ? `Remove ${item.title} from My List` : `Add ${item.title} to My List`
                      }
                      aria-pressed={inList}
                      style={{ borderColor: "rgba(255,255,255,0.5)", color: "white" }}
                    >
                      {inList ? <Check size={13} /> : <Plus size={13} />}
                    </ActionIcon>
                  )}

                  <ActionIcon
                    variant="outline"
                    color="gray.0"
                    radius="xl"
                    size={26}
                    aria-label={`Like ${item.title}`}
                    style={{ borderColor: "rgba(255,255,255,0.5)", color: "white" }}
                  >
                    <ThumbsUp size={13} />
                  </ActionIcon>
                </Group>

                <ActionIcon
                  component={Link}
                  href={item.href}
                  variant="outline"
                  color="gray.0"
                  radius="xl"
                  size={26}
                  aria-label={`More info about ${item.title}`}
                  style={{ borderColor: "rgba(255,255,255,0.5)", color: "white" }}
                >
                  <ChevronDown size={13} />
                </ActionIcon>
              </Group>

              <Text size="10px" fw={700} c="white" mt={9} lineClamp={1}>
                {item.title}
              </Text>

              <Group gap={6} mt={3} wrap="nowrap">
                {item.rating ? (
                  <Text size="9px" fw={700} c="var(--cine-accent-soft)">
                    {Math.round(item.rating * 10)}% match
                  </Text>
                ) : null}
                {item.year && (
                  <Text size="9px" c="gray.5">
                    {item.year}
                  </Text>
                )}
              </Group>

              <Text size="9px" c="gray.5" mt={4} lineClamp={1}>
                {meta ?? genres.join("  ·  ")}
              </Text>
            </Box>
          </Box>
        </Box>
      </Box>

      {onRemove && (
        <ActionIcon
          onClick={onRemove}
          aria-label={`${removeLabel} — ${item.title}`}
          variant="filled"
          radius="xl"
          size="sm"
          style={{
            position: "absolute",
            top: 6,
            right: 6,
            zIndex: 2,
            background: "rgba(8,8,12,0.75)",
            color: "white",
          }}
        >
          <Plus size={13} style={{ transform: "rotate(45deg)" }} />
        </ActionIcon>
      )}
    </Box>
  );
}
