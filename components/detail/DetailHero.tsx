"use client";

import { ActionIcon, Box, Button, Group, Text, Title, Tooltip } from "@mantine/core";
import { Check, Play, Plus, Share2, ThumbsUp } from "lucide-react";
import { MediaImage } from "@/components/ui/MediaImage";
import { tmdbImage } from "@/lib/tmdb/client";

export interface DetailHeroProps {
  title: string;
  backdropPath: string | null;
  tagline?: string | null;
  /** e.g. "2019–2023" for a series, "2024" for a film. */
  year: string;
  /** "2h 14m" or "4 Seasons". */
  lengthLabel?: string;
  rating: number;
  certification?: string;
  genres?: { id: number; name: string }[];
  /** "Play" becomes "Resume S2 E4" when there's progress to pick up. */
  playLabel?: string;
  onPlay: () => void;
  inList?: boolean;
  onToggleList?: () => void;
  liked?: boolean;
  onToggleLike?: () => void;
  onShare: () => void;
}

/**
 * The detail-page billboard: full-bleed artwork with the title and the
 * primary actions laid over it, fading into the page below.
 *
 * It sits under the floating header — the page opts into that with
 * `cine-full-bleed` — so artwork owns the top of the screen.
 */
export function DetailHero({
  title,
  backdropPath,
  tagline,
  year,
  lengthLabel,
  rating,
  certification,
  genres,
  playLabel = "Play",
  onPlay,
  inList = false,
  onToggleList,
  liked = false,
  onToggleLike,
  onShare,
}: DetailHeroProps) {
  return (
    <Box
      component="section"
      style={{
        position: "relative",
        height: "clamp(420px, 78vh, 880px)",
        overflow: "hidden",
      }}
    >
      <MediaImage
        src={tmdbImage.backdrop(backdropPath, "original")}
        alt=""
        sizes="100vw"
        priority
      />

      <Box
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(77deg, rgba(8,8,12,0.92) 0%, rgba(8,8,12,0.7) 32%, transparent 62%), linear-gradient(to top, var(--mantine-color-body) 0%, rgba(8,8,12,0.5) 16%, transparent 48%)",
        }}
      />

      <Box
        style={{
          position: "relative",
          zIndex: 1,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding:
            "var(--cine-header-height) var(--cine-gutter) clamp(40px, 8vh, 96px)",
        }}
      >
        <Box style={{ maxWidth: "min(680px, 94%)" }}>
          <Title
            order={1}
            c="white"
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(2.25rem, 5.5vw, 4.5rem)",
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
              textShadow: "0 2px 24px rgba(0,0,0,0.6)",
            }}
          >
            {title}
          </Title>

          {tagline && (
            <Text c="gray.4" fs="italic" mt={10} size="lg" lineClamp={2}>
              {tagline}
            </Text>
          )}

          <Group gap="sm" mt={16} align="center" wrap="wrap">
            {rating > 0 && (
              <Text size="sm" fw={700} c="var(--cine-accent-soft)">
                {Math.round(rating * 10)}% match
              </Text>
            )}
            <Text size="sm" c="gray.3">
              {year}
            </Text>
            {certification && (
              <Text
                size="xs"
                c="gray.3"
                px={7}
                py={1}
                style={{ border: "1px solid rgba(255,255,255,0.45)", borderRadius: 3 }}
              >
                {certification}
              </Text>
            )}
            {lengthLabel && (
              <Text size="sm" c="gray.3">
                {lengthLabel}
              </Text>
            )}
            <Text
              size="10px"
              fw={700}
              c="gray.4"
              px={5}
              style={{ border: "1px solid rgba(255,255,255,0.35)", borderRadius: 3 }}
            >
              HD
            </Text>
          </Group>

          {genres && genres.length > 0 && (
            <Text size="sm" c="gray.5" mt={8}>
              {genres.slice(0, 3).map((genre) => genre.name).join("  ·  ")}
            </Text>
          )}

          <Group gap="sm" mt={26} wrap="wrap">
            <Button
              onClick={onPlay}
              size="lg"
              radius="sm"
              leftSection={<Play size={20} fill="currentColor" />}
              styles={{ root: { background: "white", color: "#08080c", paddingInline: 30 } }}
            >
              {playLabel}
            </Button>

            {onToggleList && (
              <Tooltip label={inList ? "Remove from My List" : "Add to My List"}>
                <ActionIcon
                  onClick={onToggleList}
                  size={48}
                  radius="xl"
                  variant="outline"
                  aria-label={inList ? `Remove ${title} from My List` : `Add ${title} to My List`}
                  aria-pressed={inList}
                  style={{
                    borderColor: "rgba(255,255,255,0.5)",
                    background: "rgba(42,42,42,0.6)",
                    color: "white",
                  }}
                >
                  {inList ? <Check size={22} /> : <Plus size={22} />}
                </ActionIcon>
              </Tooltip>
            )}

            {onToggleLike && (
              <Tooltip label={liked ? "Rated" : "I like this"}>
                <ActionIcon
                  onClick={onToggleLike}
                  size={48}
                  radius="xl"
                  variant="outline"
                  aria-label={`Like ${title}`}
                  aria-pressed={liked}
                  style={{
                    borderColor: "rgba(255,255,255,0.5)",
                    background: "rgba(42,42,42,0.6)",
                    color: liked ? "var(--cine-accent-soft)" : "white",
                  }}
                >
                  <ThumbsUp size={20} fill={liked ? "currentColor" : "none"} />
                </ActionIcon>
              </Tooltip>
            )}

            <Tooltip label="Share">
              <ActionIcon
                onClick={onShare}
                size={48}
                radius="xl"
                variant="outline"
                aria-label={`Share ${title}`}
                style={{
                  borderColor: "rgba(255,255,255,0.5)",
                  background: "rgba(42,42,42,0.6)",
                  color: "white",
                }}
              >
                <Share2 size={20} />
              </ActionIcon>
            </Tooltip>
          </Group>
        </Box>
      </Box>
    </Box>
  );
}
