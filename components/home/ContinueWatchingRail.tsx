"use client";

import { useMemo } from "react";
import { MediaRail } from "@/components/ui/MediaRail";
import { TitleCard } from "@/components/ui/TitleCard";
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

interface ContinueWatchingRailProps {
  noGutter?: boolean;
}

/**
 * The resume rail.
 *
 * It uses the same expanding title card as every editorial row — a
 * different card on the most important row of the page would read as a
 * different product — with the progress bar and "22 min left" carried
 * through into it. Hides entirely when there is nothing to resume; an
 * empty state here is just noise.
 */
export function ContinueWatchingRail({ noGutter = false }: ContinueWatchingRailProps) {
  const { entries, isLoading } = useContinueWatching();
  const remove = useRemoveWatchProgress();

  const items = useMemo(() => entries.map(toCardItem), [entries]);

  /*
   * Nothing is drawn until we know there is something to resume. Showing
   * a loading row first means every visitor with an empty history — most
   * of them, and every first-time one — watches the top of the page jump
   * as it withdraws.
   */
  if (isLoading || entries.length === 0) return null;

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
          <TitleCard
            item={item}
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
