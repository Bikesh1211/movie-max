"use client";

import { Box, Group, Highlight, Text } from "@mantine/core";
import { Film, Tv, User } from "lucide-react";
import { MediaImage } from "@/components/ui/MediaImage";
import type { MediaCardItem, MediaKind } from "@/lib/media/card-item";
import { tmdbImage } from "@/lib/tmdb/client";

const KIND_ICON = { movie: Film, tv: Tv, person: User } as const;
const KIND_LABEL: Record<MediaKind, string> = {
  movie: "Movie",
  tv: "TV",
  person: "Person",
};

interface SuggestionRowProps {
  item: MediaCardItem;
  highlighted: boolean;
  /** The typed term, so the matched span can be marked in the title. */
  term: string;
  onSelect: () => void;
  onHover: () => void;
}

/**
 * One typeahead result: artwork, title with the matched span marked, and
 * the kind it is. Shared by the header bar and the command palette so
 * results look and behave the same wherever they surface.
 */
export function SuggestionRow({
  item,
  highlighted,
  term,
  onSelect,
  onHover,
}: SuggestionRowProps) {
  const Icon = KIND_ICON[item.kind];
  const artwork =
    item.kind === "person"
      ? tmdbImage.profile(item.posterPath, "w185")
      : tmdbImage.poster(item.posterPath, "w154");

  return (
    <Box
      component="button"
      type="button"
      role="option"
      aria-selected={highlighted}
      data-highlighted={highlighted || undefined}
      onClick={onSelect}
      onMouseMove={onHover}
      className="cine-suggestion"
    >
      <Box className="cine-suggestion-art">
        <MediaImage
          src={artwork}
          alt=""
          sizes="40px"
          fallbackIcon={item.kind === "person" ? "person" : "film"}
        />
      </Box>

      <Box style={{ minWidth: 0, flex: 1 }}>
        <Highlight component="div" highlight={term} size="sm" fw={600} lineClamp={1}>
          {item.title}
        </Highlight>
        <Group gap={6} mt={2} wrap="nowrap">
          <Icon size={12} aria-hidden style={{ flexShrink: 0, opacity: 0.6 }} />
          <Text size="xs" c="dimmed" lineClamp={1}>
            {[KIND_LABEL[item.kind], item.year, item.subtitle].filter(Boolean).join("  ·  ")}
          </Text>
        </Group>
      </Box>
    </Box>
  );
}
