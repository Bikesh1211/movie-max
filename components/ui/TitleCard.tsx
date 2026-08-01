"use client";

import { ActionIcon, Box, Group, Text, Tooltip } from "@mantine/core";
import { useReducedMotion } from "framer-motion";
import { ChevronDown, Check, Play, Plus, ThumbsUp, VolumeX, Volume2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { MediaImage } from "@/components/ui/MediaImage";
import { TrailerPreview } from "@/components/ui/TrailerPreview";
import type { MediaCardItem } from "@/lib/media/card-item";
import { genreNames } from "@/lib/tmdb/genres";
import { tmdbImage } from "@/lib/tmdb/client";
import { usePrefetchIntent } from "@/hooks/usePrefetchIntent";
import { useTitlePreview } from "@/lib/queries/preview";

/** Hovering across a row shouldn't fire every card it passes over. */
const HOVER_DELAY_MS = 400;

/** How far a card can sit from the rail edge before it expands inward. */
const EDGE_MARGIN_PX = 96;

export interface TitleCardProps {
  item: MediaCardItem;
  /** 0–100 resume bar, when the title is in progress. */
  progress?: number;
  /** Replaces the default meta line, e.g. "S2 E4 · 22 min left". */
  meta?: string;
  onRemove?: () => void;
  removeLabel?: string;
  priority?: boolean;
  inList?: boolean;
  onToggleList?: () => void;
  liked?: boolean;
  onToggleLike?: () => void;
}

type Edge = "start" | "end" | null;

/**
 * A landscape title card that expands on sustained hover into a preview
 * panel with the actions and metadata, the way the big streaming rows
 * behave.
 *
 * The expansion grows the card in place and *pushes its neighbours
 * aside* rather than covering them — that displacement is what makes the
 * row read as a physical shelf. It's driven entirely from CSS sibling
 * selectors keyed off `data-expanded`, so opening a card costs one
 * attribute change and no re-render anywhere else in the row.
 *
 * Expansion is hover- and focus-driven only, and is suppressed on touch
 * devices, where there is no hover to disambiguate a peek from a tap.
 */
export function TitleCard({
  item,
  progress,
  meta,
  onRemove,
  removeLabel = "Remove",
  priority = false,
  inList = false,
  onToggleList,
  liked = false,
  onToggleLike,
}: TitleCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [edge, setEdge] = useState<Edge>(null);
  const [muted, setMuted] = useState(true);
  const { prefetch, arm: armPrefetch } = usePrefetchIntent();
  const reduceMotion = useReducedMotion();
  const hostRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  /**
   * A card near either end of the visible track has to grow inward or it
   * would expand under the rail's clipped edge. Measured at hover time
   * rather than by index, because which cards sit at the edge changes
   * with every scroll.
   */
  const resolveEdge = useCallback((): Edge => {
    const host = hostRef.current;
    const rail = host?.closest<HTMLElement>(".cine-rail");
    if (!host || !rail) return null;
    const card = host.getBoundingClientRect();
    const track = rail.getBoundingClientRect();
    if (card.left - track.left < EDGE_MARGIN_PX) return "start";
    if (track.right - card.right < EDGE_MARGIN_PX) return "end";
    return null;
  }, []);

  const open = useCallback(() => {
    // The route is armed on entry; the panel waits out the hover delay.
    armPrefetch();
    // Touch browsers synthesise mouseenter on tap; without this guard the
    // panel would flash open on the way to following the link.
    if (!window.matchMedia("(hover: hover)").matches) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setEdge(resolveEdge());
      setExpanded(true);
    }, HOVER_DELAY_MS);
  }, [resolveEdge, armPrefetch]);

  const close = useCallback(() => {
    clearTimeout(timer.current);
    setExpanded(false);
    setMuted(true);
  }, []);

  const focus = useCallback(() => {
    armPrefetch();
    clearTimeout(timer.current);
    setEdge(resolveEdge());
    setExpanded(true);
  }, [resolveEdge, armPrefetch]);

  // Only fetched once a card has actually been opened.
  const preview = useTitlePreview(item.kind, item.id, expanded);
  const trailerKey = reduceMotion ? null : preview.data?.trailerKey ?? null;

  const artwork =
    tmdbImage.backdrop(item.backdropPath, "w780") ??
    tmdbImage.poster(item.posterPath, "w342");

  const genres = preview.data?.genres?.length
    ? preview.data.genres.slice(0, 3)
    : genreNames(item.genreIds, 3);

  return (
    <Box
      ref={hostRef}
      className="cine-title-card"
      data-expanded={expanded || undefined}
      data-edge={edge ?? undefined}
      onMouseEnter={open}
      onMouseLeave={close}
      onFocusCapture={focus}
      onBlurCapture={close}
    >
      <Box className="cine-title-card-inner">
        <Box
          component={Link}
          href={item.href}
          prefetch={prefetch}
          aria-label={`${item.title}${item.year ? `, ${item.year}` : ""}`}
          className="cine-title-card-art"
        >
          <MediaImage
            src={artwork}
            alt=""
            sizes="(max-width: 600px) 70vw, (max-width: 1200px) 32vw, 320px"
            priority={priority}
          />

          {expanded && trailerKey && (
            <TrailerPreview key={trailerKey} trailerKey={trailerKey} muted={muted} />
          )}


          {typeof progress === "number" && (
            <Box className="cine-title-card-progress">
              <Box
                style={{ width: `${Math.min(100, Math.max(2, progress))}%` }}
                data-fill
              />
            </Box>
          )}
        </Box>

        {expanded && trailerKey && (
          <ActionIcon
            onClick={() => setMuted((current) => !current)}
            className="cine-title-card-mute"
            variant="outline"
            radius="xl"
            size={24}
            aria-label={muted ? "Unmute preview" : "Mute preview"}
            aria-pressed={!muted}
          >
            {muted ? <VolumeX size={12} /> : <Volume2 size={12} />}
          </ActionIcon>
        )}

        {/* Revealed by the expansion; out of the tab order until then. */}
        <Box className="cine-title-card-panel" aria-hidden={!expanded} inert={!expanded}>
          <Group justify="space-between" wrap="nowrap" gap={6}>
            <Group gap={6} wrap="nowrap">
              <PanelLink
                href={`${item.href}?play=1`}
                label={`Play ${item.title}`}
                tooltip="Play"
                primary
              >
                <Play size={13} fill="currentColor" />
              </PanelLink>

              {onToggleList && (
                <PanelButton
                  onClick={onToggleList}
                  label={
                    inList
                      ? `Remove ${item.title} from My List`
                      : `Add ${item.title} to My List`
                  }
                  tooltip={inList ? "Remove from My List" : "Add to My List"}
                  pressed={inList}
                >
                  {inList ? <Check size={13} /> : <Plus size={13} />}
                </PanelButton>
              )}

              {onToggleLike && (
                <PanelButton
                  onClick={onToggleLike}
                  label={`Like ${item.title}`}
                  tooltip="I like this"
                  pressed={liked}
                >
                  <ThumbsUp size={13} fill={liked ? "currentColor" : "none"} />
                </PanelButton>
              )}
            </Group>

            <PanelLink
              href={item.href}
              label={`More info about ${item.title}`}
              tooltip="More info"
            >
              <ChevronDown size={13} />
            </PanelLink>
          </Group>

          <Text className="cine-title-card-name" lineClamp={1}>
            {item.title}
          </Text>

          <Group gap={7} wrap="nowrap" className="cine-title-card-meta">
            {item.rating ? (
              <Text span inherit c="var(--cine-accent-soft)" fw={700}>
                {Math.round(item.rating * 10)}% match
              </Text>
            ) : null}
            {preview.data?.certification && (
              <Text span inherit className="cine-cert">
                {preview.data.certification}
              </Text>
            )}
            {preview.data?.lengthLabel && (
              <Text span inherit>
                {preview.data.lengthLabel}
              </Text>
            )}
            {!preview.data?.lengthLabel && item.year && (
              <Text span inherit>
                {item.year}
              </Text>
            )}
            <Text span inherit className="cine-cert">
              HD
            </Text>
          </Group>

          <Text className="cine-title-card-genres" lineClamp={1}>
            {meta ?? genres.join("  ·  ")}
          </Text>
        </Box>
      </Box>

      {onRemove && (
        <ActionIcon
          onClick={onRemove}
          aria-label={`${removeLabel} — ${item.title}`}
          variant="filled"
          radius="xl"
          size="sm"
          className="cine-title-card-remove"
        >
          <Plus size={13} style={{ transform: "rotate(45deg)" }} />
        </ActionIcon>
      )}
    </Box>
  );
}

interface PanelActionProps {
  children: ReactNode;
  label: string;
  tooltip: string;
  primary?: boolean;
}

interface PanelLinkProps extends PanelActionProps {
  href: string;
}

interface PanelButtonProps extends PanelActionProps {
  onClick: () => void;
  pressed?: boolean;
}

function className(primary: boolean) {
  return primary ? "cine-panel-action cine-panel-action--primary" : "cine-panel-action";
}

function PanelLink({ children, label, tooltip, href, primary = false }: PanelLinkProps) {
  return (
    <Tooltip label={tooltip} withinPortal openDelay={300} fz="xs">
      <ActionIcon
        component={Link}
        href={href}
        radius="xl"
        size={28}
        variant={primary ? "filled" : "outline"}
        aria-label={label}
        className={className(primary)}
      >
        {children}
      </ActionIcon>
    </Tooltip>
  );
}

function PanelButton({
  children,
  label,
  tooltip,
  onClick,
  pressed,
  primary = false,
}: PanelButtonProps) {
  return (
    <Tooltip label={tooltip} withinPortal openDelay={300} fz="xs">
      <ActionIcon
        onClick={onClick}
        radius="xl"
        size={28}
        variant={primary ? "filled" : "outline"}
        aria-label={label}
        aria-pressed={pressed}
        className={className(primary)}
      >
        {children}
      </ActionIcon>
    </Tooltip>
  );
}
