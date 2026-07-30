"use client";

import { useMemo } from "react";
import { MediaRail } from "@/components/ui/MediaRail";
import { PosterCard } from "@/components/ui/PosterCard";
import type { MediaCardItem } from "@/lib/media/card-item";
import {
  useContinueWatching,
  useRemoveWatchProgress,
} from "@/lib/queries/watch-progress";
import {
  progressPercent,
  resumeHref,
  watchProgressMeta,
  type WatchProgressEntry,
} from "@/lib/watch-progress/types";

function toCardItem(entry: WatchProgressEntry): MediaCardItem {
  return {
    id: entry.mediaId,
    kind: entry.mediaType,
    title: entry.title,
    // Cards link straight back into playback rather than the detail page.
    href: resumeHref(entry),
    posterPath: entry.posterPath,
    backdropPath: entry.stillPath ?? entry.backdropPath,
    year: null,
    rating: null,
    overview: null,
    subtitle: null,
    genreIds: [],
  };
}

/**
 * The resume rail. Uses landscape stills so it reads as "pick up where
 * you left off" rather than another poster row, and hides entirely when
 * there's nothing to resume — an empty state here is just noise.
 */
interface ContinueWatchingRailProps {
  noGutter?: boolean;
}

export function ContinueWatchingRail({ noGutter = false }: ContinueWatchingRailProps) {
  const { entries, isLoading } = useContinueWatching();
  const remove = useRemoveWatchProgress();

  const items = useMemo(() => entries.map(toCardItem), [entries]);

  if (!isLoading && entries.length === 0) return null;

  return (
    <MediaRail
      title="Continue Watching"
      items={items}
      loading={isLoading}
      shape="still"
      noGutter={noGutter}
      renderCard={(item, index) => {
        const entry = entries[index];
        if (!entry) return null;
        return (
          <PosterCard
            item={item}
            shape="still"
            progress={progressPercent(entry)}
            meta={watchProgressMeta(entry)}
            removeLabel="Remove from Continue Watching"
            onRemove={() =>
              remove.mutate({ mediaType: entry.mediaType, mediaId: entry.mediaId })
            }
          />
        );
      }}
    />
  );
}
