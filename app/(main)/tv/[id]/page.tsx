"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { Box, Stack, Text, Title } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";

import { tmdbImage } from "@/lib/tmdb/client";
import { api } from "@/lib/queries/client";
import { useTVDetail, useSimilarTVShows, useTVRecommendations } from "@/lib/queries/tv";
import type { TMDBTVShow, TMDBMovieImage } from "@/lib/tmdb/types";
import { MovieVideos } from "@/components/movies/MovieVideos";
import { StreamPlayer, type StreamPlayerHandle } from "@/components/streaming/StreamPlayer";
import { EpisodesSection } from "@/components/tv/EpisodesSection";
import { EpisodeList, episodeLabel } from "@/components/tv/EpisodeList";
import { useTVSeasonEpisodes } from "@/lib/queries/tv";
import { DetailHero } from "@/components/detail/DetailHero";
import { DetailFacts } from "@/components/detail/DetailFacts";
import { MediaTab } from "@/components/movies/MovieTabs";
import { SimilarMoviesRow } from "@/components/movies/SimilarMoviesRow";
import { WatchPartyCreate } from "@/components/movies/WatchPartyCreate";
import { usePlaybackParams } from "@/hooks/usePlaybackParams";
import { useContinueWatching } from "@/lib/queries/watch-progress";
import { progressPercent } from "@/lib/watch-progress/types";

function formatRuntime(minutes: number): string {
  if (!minutes) return "";
  if (minutes < 60) return `${minutes}m`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

function SkeletonBar({ width }: { width: number }) {
  return (
    <Box
      className="cine-shimmer"
      style={{ height: 20, width: `${width}%`, borderRadius: 4 }}
    />
  );
}

export default function TVShowDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const tvId = Number(id);
  const playerRef = useRef<StreamPlayerHandle | null>(null);
  const playback = usePlaybackParams();
  const [isFavorited, setIsFavorited] = useState(false);
  const [tvSeason, setTvSeason] = useState(playback.season ?? 1);
  const [tvEpisode, setTvEpisode] = useState(playback.episode ?? 1);
  const { entries: continueWatchingEntries } = useContinueWatching();

  const { data: showData, isLoading: loading } = useTVDetail(tvId);
  const { data: similarTV } = useSimilarTVShows(tvId);
  const { data: tvRecommendations } = useTVRecommendations(tvId);
  const { data: imagesData } = useQuery({
    queryKey: ["tv-images", id],
    queryFn: () =>
      api<{ data: { backdrops: TMDBMovieImage[]; posters: TMDBMovieImage[] } }>(
        `/api/tv/${id}/images`,
      ),
    select: (res) => res.data,
  });

  const show = showData as TMDBTVShow | null;
  const backdrops = imagesData?.backdrops ?? [];
  const posters = imagesData?.posters ?? [];

  const continueWatching =
    continueWatchingEntries.find(
      (entry) => entry.mediaType === "tv" && entry.mediaId === tvId,
    ) ?? null;

  const openPlayer = useCallback(() => playerRef.current?.open(), []);

  const handlePlayClick = useCallback(() => {
    if (continueWatching?.season != null && continueWatching.episode != null) {
      setTvSeason(continueWatching.season);
      setTvEpisode(continueWatching.episode);
    }
    openPlayer();
  }, [continueWatching, openPlayer]);

  /** Choosing an episode is what starts a session; the player records it. */
  const handleSelectEpisode = useCallback(
    (season: number, episode: number) => {
      setTvSeason(season);
      setTvEpisode(episode);
      openPlayer();
    },
    [openPlayer],
  );

  // Honour `?play=1` from the hero and Continue Watching cards.
  const autoPlayed = useRef(false);
  useEffect(() => {
    if (!playback.autoPlay || autoPlayed.current || !show) return;
    autoPlayed.current = true;
    playerRef.current?.open();
  }, [playback.autoPlay, show]);

  const handleShare = useCallback(() => {
    if (navigator.share) {
      navigator.share({ title: show?.name, url: window.location.href }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
  }, [show?.name]);

  const { data: currentSeasonDetail } = useTVSeasonEpisodes(tvId, tvSeason);
  const currentEpisodeName = currentSeasonDetail?.episodes.find(
    (item) => item.episode_number === tvEpisode,
  )?.name;

  const episodeProgress = useMemo(() => {
    if (!continueWatching?.season || !continueWatching.episode) return null;
    return {
      season: continueWatching.season,
      episode: continueWatching.episode,
      percent: progressPercent(continueWatching),
    };
  }, [continueWatching]);

  if (loading) {
    return (
      <Box className="cine-full-bleed">
        <Box className="cine-shimmer" style={{ height: "60vh", minHeight: 400 }} />
        <Box px="var(--cine-gutter)" py="xl">
          <Stack gap="md">
            {[60, 80, 40, 90, 50].map((width) => (
              <SkeletonBar key={width} width={width} />
            ))}
          </Stack>
        </Box>
      </Box>
    );
  }

  if (!show) {
    return (
      <Box ta="center" py="xl">
        <Text c="dimmed">TV show not found</Text>
      </Box>
    );
  }

  const avgRuntime = show.episode_run_time?.[0] || 0;
  const cast = show.credits?.cast ?? [];
  const year = show.first_air_date?.slice(0, 4) || "—";
  const yearEnd = show.last_air_date?.slice(0, 4);
  const yearDisplay = yearEnd && yearEnd !== year ? `${year}–${yearEnd}` : year;
  const seasonCount = show.seasons?.filter((s) => s.season_number > 0).length ?? 0;

  const playLabel = continueWatching?.season
    ? `Resume S${continueWatching.season} E${continueWatching.episode}`
    : "Play";

  return (
    <Box className="cine-full-bleed">
      <DetailHero
        title={show.name}
        backdropPath={show.backdrop_path}
        tagline={show.tagline}
        year={yearDisplay}
        lengthLabel={
          seasonCount > 0 ? `${seasonCount} Season${seasonCount > 1 ? "s" : ""}` : undefined
        }
        rating={show.vote_average ?? 0}
        genres={show.genres}
        playLabel={playLabel}
        onPlay={handlePlayClick}
        liked={isFavorited}
        onToggleLike={() => setIsFavorited((value) => !value)}
        onShare={handleShare}
      />

      {/* Page-level player — the hero owns the play button. */}
      <StreamPlayer
        ref={playerRef}
        tmdbId={tvId}
        kind="tv"
        title={show.name}
        subtitle={episodeLabel(tvSeason, tvEpisode, currentEpisodeName)}
        posterUrl={tmdbImage.backdrop(show.backdrop_path)}
        season={tvSeason}
        episode={tvEpisode}
        showPlayButton={false}
        episodePicker={
          <EpisodeList
            tvId={tvId}
            seasons={show.seasons ?? []}
            currentSeason={tvSeason}
            currentEpisode={tvEpisode}
            onSeasonChange={(season) => {
              setTvSeason(season);
              setTvEpisode(1);
            }}
            onSelectEpisode={(season, episodeNumber) => {
              setTvSeason(season);
              setTvEpisode(episodeNumber);
            }}
            progress={episodeProgress}
            compact
          />
        }
        watchSession={{
          mediaType: "tv",
          mediaId: tvId,
          title: show.name,
          posterPath: show.poster_path,
          backdropPath: show.backdrop_path,
          season: tvSeason,
          episode: tvEpisode,
          durationSeconds: avgRuntime > 0 ? avgRuntime * 60 : null,
          initialPositionSeconds:
            continueWatching?.season === tvSeason &&
            continueWatching?.episode === tvEpisode
              ? playback.resumeSeconds || continueWatching.positionSeconds
              : 0,
        }}
        onPrevEpisode={() => {
          if (tvEpisode > 1) setTvEpisode(tvEpisode - 1);
        }}
        onNextEpisode={() => {
          const maxEp =
            show.seasons?.find((s) => s.season_number === tvSeason)?.episode_count ?? 12;
          if (tvEpisode < maxEp) setTvEpisode(tvEpisode + 1);
        }}
      />

      <DetailFacts
        overview={show.overview}
        cast={cast}
        authors={{
          label: "Creators",
          names: show.created_by?.map((creator) => creator.name) ?? [],
        }}
        genres={show.genres}
        watchProviders={show.watchProviders}
        extraFacts={[
          {
            label: "Status",
            values: [
              { name: show.status === "Returning Series" ? "Ongoing" : show.status },
            ],
          },
          ...(show.networks?.length
            ? [
                {
                  label: "Network",
                  values: show.networks.map((network) => ({ name: network.name })),
                },
              ]
            : []),
          ...(avgRuntime > 0
            ? [{ label: "Episode length", values: [{ name: formatRuntime(avgRuntime) }] }]
            : []),
        ]}
      />

      <EpisodesSection
        tvId={tvId}
        seasons={show.seasons ?? []}
        currentSeason={tvSeason}
        currentEpisode={tvEpisode}
        onSeasonChange={(season) => {
          setTvSeason(season);
          setTvEpisode(1);
        }}
        onSelectEpisode={handleSelectEpisode}
        progress={episodeProgress}
      />

      <Box px="var(--cine-gutter)" mt="var(--cine-row-gap)">
        <WatchPartyCreate movieTvId={tvId} kind="tv" title={show.name} />
      </Box>

      {show.videos && show.videos.length > 0 && (
        <Box px="var(--cine-gutter)" mt="var(--cine-row-gap)">
          <Title order={2} mb="lg" style={{ fontFamily: "var(--font-display)" }}>
            Trailers &amp; More
          </Title>
          <MovieVideos movieId={tvId} videos={show.videos} compact />
        </Box>
      )}

      <Box px="var(--cine-gutter)" mt="var(--cine-row-gap)">
        {similarTV && similarTV.length > 0 && (
          <SimilarMoviesRow
            title="More Like This"
            movies={similarTV.map((item) => ({
              id: item.id,
              title: item.title,
              poster: tmdbImage.poster(item.poster_path, "w342") ?? undefined,
              rating: item.vote_average,
              year: item.release_date?.slice(0, 4) || "—",
            }))}
          />
        )}
        {tvRecommendations && tvRecommendations.length > 0 && (
          <SimilarMoviesRow
            title="Because You Watched"
            subtitle={show.name}
            movies={tvRecommendations.map((item) => ({
              id: item.id,
              title: item.title,
              poster: tmdbImage.poster(item.poster_path, "w342") ?? undefined,
              rating: item.vote_average,
              year: item.release_date?.slice(0, 4) || "—",
            }))}
          />
        )}
      </Box>

      {(backdrops.length > 0 || posters.length > 0) && (
        <Box px="var(--cine-gutter)" mt="var(--cine-row-gap)" pb={64}>
          <Title order={2} mb="lg" style={{ fontFamily: "var(--font-display)" }}>
            Photos
          </Title>
          <MediaTab backdrops={backdrops} posters={posters} kind="tv" movieId={tvId} />
        </Box>
      )}
    </Box>
  );
}
