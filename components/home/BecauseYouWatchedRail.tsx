"use client";

import { useMemo } from "react";
import { MediaRail } from "@/components/ui/MediaRail";
import { toCardItems } from "@/lib/media/card-item";
import { useMovieRecommendations } from "@/lib/queries/movies";
import { useTVRecommendations } from "@/lib/queries/tv";
import { useContinueWatching } from "@/lib/queries/watch-progress";
import type { TMDBMovieListItem, TMDBTVListItem } from "@/lib/tmdb/types";

interface BecauseYouWatchedRailProps {
  noGutter?: boolean;
}

/**
 * "Because you watched …" — recommendations anchored to the last title
 * the viewer actually started.
 *
 * Naming the anchor is the whole point: a row headed with something you
 * remember watching earns a look, where a bare "Recommended" reads as
 * filler. Renders nothing for visitors with no history rather than
 * showing a personalised row with no person in it.
 */
export function BecauseYouWatchedRail({ noGutter = false }: BecauseYouWatchedRailProps) {
  const { entries } = useContinueWatching();
  const anchor = entries[0] ?? null;
  const isMovie = anchor?.mediaType === "movie";

  // Both hooks always run — hooks can't be conditional — but each is
  // disabled unless its kind is the one being asked about.
  const movies = useMovieRecommendations(isMovie && anchor ? anchor.mediaId : 0);
  const shows = useTVRecommendations(!isMovie && anchor ? anchor.mediaId : 0);
  const source = isMovie ? movies : shows;

  const items = useMemo(
    () =>
      toCardItems(
        (source.data ?? []) as TMDBMovieListItem[] | TMDBTVListItem[],
        isMovie ? "movie" : "tv",
      ),
    [source.data, isMovie],
  );

  if (!anchor) return null;

  return (
    <MediaRail
      title={`Because you watched ${anchor.title}`}
      items={items}
      loading={source.isLoading}
      noGutter={noGutter}
    />
  );
}
