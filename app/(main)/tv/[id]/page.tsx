"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import type { StreamPlayerHandle } from "@/components/streaming/StreamPlayer";
import {
  Badge,
  Box,
  Button,
  Group,
  Image,
  ActionIcon,
  Paper,
  Stack,
  Text,
  Tooltip,
} from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { useQuery } from "@tanstack/react-query";
import { Play, Star, Share2, Heart, MessageCircle, Camera } from "lucide-react";

import { tmdbImage } from "@/lib/tmdb/client";
import { api } from "@/lib/queries/client";
import { useTVDetail, useSimilarTVShows, useTVRecommendations } from "@/lib/queries/tv";
import type {
  TMDBTVShow,
  TMDBMovieImage,
} from "@/lib/tmdb/types";
import { MovieVideos } from "@/components/movies/MovieVideos";
import { StreamPlayer } from "@/components/streaming/StreamPlayer";
import { SeasonEpisodeList } from "@/components/tv/SeasonEpisodeList";
import { EpisodePicker } from "@/components/tv/EpisodePicker";
import { MovieHero } from "@/components/movies/MovieHero";
import { MovieTabs, OverviewTab, CastTab, DiscussionsTab, MediaTab } from "@/components/movies/MovieTabs";
import { RightSidebar } from "@/components/movies/RightSidebar";
import { SimilarMoviesRow } from "@/components/movies/SimilarMoviesRow";
import { WatchPartyCreate } from "@/components/movies/WatchPartyCreate";
import { getSidebarStats, getCommunityPosts } from "@/lib/mock-data";

interface ContinueWatchingData {
  season: number;
  episode: number;
  progress: number;
  remaining: string;
  timestamp: number;
}

const CW_KEY_PREFIX = "cw_tv_";

function getContinueWatching(tvId: number): ContinueWatchingData | null {
  try {
    const raw = localStorage.getItem(`${CW_KEY_PREFIX}${tvId}`);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function setContinueWatching(tvId: number, data: ContinueWatchingData) {
  try {
    localStorage.setItem(`${CW_KEY_PREFIX}${tvId}`, JSON.stringify(data));
  } catch {
    // silent
  }
}

function formatRuntime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
}

function SkeletonBar({ width }: { width: number }) {
  return (
    <Box
      style={{
        height: 20,
        width: `${width}%`,
        borderRadius: 4,
        background: "var(--mantine-color-cineSphereDark-2)",
      }}
    />
  );
}

export default function TVShowDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const tvId = Number(id);
  const playerRef = useRef<StreamPlayerHandle | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  const isMobile = useMediaQuery("(max-width: 62em)");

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

  const continueWatching = getContinueWatching(tvId);

  const handlePlayClick = useCallback(() => {
    setPickerOpen(true);
  }, []);

  const handleEpisodeWatch = useCallback((seasonNum: number, episodeNum: number) => {
    const totalEp = show?.seasons?.find((s) => s.season_number === seasonNum)?.episode_count ?? 1;
    const progress = Math.round((episodeNum / totalEp) * 100);
    setContinueWatching(tvId, {
      season: seasonNum,
      episode: episodeNum,
      progress,
      remaining: `${totalEp - episodeNum} ep left`,
      timestamp: Date.now(),
    });
  }, [tvId, show]);

  const handleShare = useCallback(() => {
    if (navigator.share) {
      navigator.share({ title: show?.name, url: window.location.href }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
  }, [show?.name]);

  if (loading) {
    return (
      <Box>
        <Box style={{ height: "60vh", minHeight: 400, background: "var(--mantine-color-cineSphereDark-2)" }} />
        <Box maw={1280} mx="auto" px="md" py="xl">
          <Stack gap="md">
            {[60, 80, 40, 90, 50].map((w, i) => (
              <SkeletonBar key={i} width={w} />
            ))}
          </Stack>
        </Box>
      </Box>
    );
  }

  if (!show) {
    return <Box ta="center" py="xl"><Text c="dimmed">TV show not found</Text></Box>;
  }

  const backdrop = tmdbImage.backdrop(show.backdrop_path);
  const poster = tmdbImage.poster(show.poster_path, "w342");
  const avgRuntime = show.episode_run_time?.[0] || 0;
  const allCast = show.credits?.cast ?? [];
  const topCast = allCast.slice(0, 8);
  const trailer = show.videos?.find((v) => v.type === "Trailer" && v.site === "YouTube");
  const trailerKey = trailer?.key ?? null;

  const sidebarStats = getSidebarStats();
  const communityPosts = getCommunityPosts();

  const year = show.first_air_date?.slice(0, 4) || "—";
  const yearEnd = show.last_air_date?.slice(0, 4);
  const yearDisplay = yearEnd && yearEnd !== year ? `${year}–${yearEnd}` : year;

  const creatorNames = show.created_by?.map((c) => c.name).join(", ");

  const watchProvidersContent = show.watchProviders && Object.keys(show.watchProviders).length > 0 ? (
    <Box>
      {(["flatrate", "rent", "buy"] as const).map((type) => {
        const providers = Object.values(show.watchProviders)
          .flatMap((r) => r[type] || [])
          .slice(0, 8);
        if (providers.length === 0) return null;
        const label = type === "flatrate" ? "Stream" : type === "rent" ? "Rent" : "Buy";
        return (
          <Box key={type} mb="xs">
            <Text size="xs" c="dimmed" mb={4} tt="uppercase" fw={600}>{label}</Text>
            <Group gap="xs">
              {providers.map((p, i) => (
                <Tooltip key={`${p.provider_name}-${i}`} label={p.provider_name}>
                  <Image
                    src={tmdbImage.logo(p.logo_path, "w92")}
                    alt={p.provider_name}
                    w={40}
                    h={40}
                    radius="md"
                    style={{ objectFit: "cover" }}
                  />
                </Tooltip>
              ))}
            </Group>
          </Box>
        );
      })}
    </Box>
  ) : null;

  const networksContent = show.networks && show.networks.length > 0 ? (
    <Group gap="md">
      {show.networks.map((network) => (
        <Paper
          key={network.id}
          p="md"
          radius="md"
          style={{
            background: "var(--mantine-color-cineSphereDark-2)",
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          {network.logo_path ? (
            <Image
              src={tmdbImage.logo(network.logo_path)}
              alt={network.name}
              h={24}
              w="auto"
              style={{ objectFit: "contain" }}
            />
          ) : (
            <Text size="sm" fw={500}>{network.name}</Text>
          )}
        </Paper>
      ))}
    </Group>
  ) : null;

  const smartBadges = [
    ...(show.vote_average >= 7 ? [{ label: "Top Rated", color: "linear-gradient(135deg, #f59e0b, #ef4444)", icon: <Star size={10} fill="white" /> }] : []),
    ...(show.status === "Returning Series" ? [{ label: "Ongoing", color: "rgba(34,197,94,0.8)" }] : []),
  ];

  return (
    <Box>
      {/* ─── Premium Cinematic Hero ─── */}
      <MovieHero
        tmdbId={tvId}
        kind="tv"
        title={show.name}
        backdropUrl={backdrop}
        posterUrl={poster}
        year={yearDisplay}
        genres={show.genres}
        tagline={show.tagline}
        rating={show.vote_average ?? 0}
        runtime={avgRuntime > 0 ? formatRuntime(avgRuntime) : undefined}
        overview={show.overview}
        seasons={show.seasons}
        trailerKey={trailerKey}
        watchProviders={show.watchProviders as any}
        onPlayClick={handlePlayClick}
        smartBadges={smartBadges}
        tmdbScore={show.vote_average ? Math.round(show.vote_average * 10) : undefined}
        continueWatching={continueWatching ? {
          progress: continueWatching.progress,
          remaining: continueWatching.remaining,
        } : null}
        isFavorited={isFavorited}
        onFavorite={() => setIsFavorited((v) => !v)}
        onShare={handleShare}
      />

      {/* ─── Episode Picker ─── */}
      {show.seasons && (
        <EpisodePicker
          opened={pickerOpen}
          onClose={() => setPickerOpen(false)}
          tvId={tvId}
          seasons={show.seasons}
          showName={show.name}
          playerRef={playerRef}
        />
      )}

      {/* ─── Stream Player (page-level, no duplicate button) ─── */}
      <StreamPlayer
        ref={playerRef}
        tmdbId={tvId}
        kind="tv"
        title={show.name}
        posterUrl={backdrop}
        seasons={show.seasons}
        showPlayButton={false}
      />

      {/* ─── Content: Main + Sidebar ─── */}
      <Box maw={1280} mx="auto" px="md" py="xl" style={{ paddingBottom: isMobile ? "calc(56px + env(safe-area-inset-bottom, 8px) + 80px)" : 0 }}>
        <Group align="flex-start" gap="xl">
          {/* ─── Main Content ─── */}
          <Box style={{ flex: 1, minWidth: 0 }}>
            {/* Watch Party */}
            <WatchPartyCreate
              movieTvId={tvId}
              kind="tv"
              title={show.name}
            />

            {/* Trailers */}
            {!loading && show?.videos && show.videos.length > 0 && (
              <Box mb="xl">
                <MovieVideos movieId={tvId} videos={show.videos} compact />
              </Box>
            )}

            {/* ─── Premium Tabs ─── */}
            <MovieTabs
              tabs={[
                { id: "overview", label: "Overview" },
                { id: "cast", label: "Cast", count: allCast.length },
                { id: "seasons", label: "Seasons", count: show.seasons?.filter((s) => s.season_number > 0).length },
                { id: "more", label: "More" },
              ]}
              morePills={[
                { id: "discussions", label: "Discussions", icon: <MessageCircle size={14} />, count: communityPosts.length },
                { id: "media", label: "Media", icon: <Camera size={14} />, count: backdrops.length + posters.length },
              ]}
              moreContent={{
                discussions: (
                  <DiscussionsTab discussions={communityPosts} />
                ),
                media: (
                  <MediaTab
                    backdrops={backdrops}
                    posters={posters}
                    kind="tv"
                    movieId={tvId}
                  />
                ),
              }}
            >
              {{
                overview: (
                  <OverviewTab
                    overview={show.overview}
                    cast={topCast}
                    originalLanguage={show.original_language?.toUpperCase()}
                    status={show.status === "Returning Series" ? "Ongoing" : show.status}
                    releaseDate={show.first_air_date ? new Date(show.first_air_date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : undefined}
                    countries={show.origin_country?.join(", ")}
                    popularity={0}
                    keywords={show.keywords?.results}
                    watchProviders={watchProvidersContent}
                  />
                ),
                cast: (
                  <CastTab
                    cast={allCast}
                    crew={show.created_by?.map((c) => ({ name: c.name, job: "Creator", id: c.id, profile_path: c.profile_path })) ?? []}
                  />
                ),
                seasons: (
                  <Box>
                    {/* Stats cards */}
                    <Group gap="md" mb="xl">
                      <Paper p="md" radius="md" style={{ flex: 1, background: "var(--mantine-color-cineSphereDark-2)", minWidth: 140 }}>
                        <Text size="xs" c="dimmed" tt="uppercase" fw={600}>Total Seasons</Text>
                        <Text fw={700} size="xl" mt={4}>{show.number_of_seasons}</Text>
                      </Paper>
                      <Paper p="md" radius="md" style={{ flex: 1, background: "var(--mantine-color-cineSphereDark-2)", minWidth: 140 }}>
                        <Text size="xs" c="dimmed" tt="uppercase" fw={600}>Total Episodes</Text>
                        <Text fw={700} size="xl" mt={4}>{show.number_of_episodes}</Text>
                      </Paper>
                      <Paper p="md" radius="md" style={{ flex: 1, background: "var(--mantine-color-cineSphereDark-2)", minWidth: 140 }}>
                        <Text size="xs" c="dimmed" tt="uppercase" fw={600}>Status</Text>
                        <Text fw={700} size="xl" mt={4}>{show.in_production ? "Active" : show.status}</Text>
                      </Paper>
                    </Group>

                    {networksContent && (
                      <Box mb="xl">
                        <Text size="xs" c="dimmed" tt="uppercase" fw={600} mb="sm">Networks</Text>
                        {networksContent}
                      </Box>
                    )}

                    {/* Season accordion */}
                    {show.seasons && show.seasons.filter((s) => s.season_number > 0).length > 0 && (
                      <Box mb="xl">
                        <SeasonEpisodeList
                          tvId={tvId}
                          seasons={show.seasons}
                          playerRef={playerRef}
                          onEpisodeWatch={handleEpisodeWatch}
                        />
                      </Box>
                    )}

                    {/* Details */}
                    <Box mb="xl">
                      <Text fw={600} size="lg" mb="sm">Details</Text>
                      <Box style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                        <Box>
                          <Text size="sm" c="dimmed">Original Language</Text>
                          <Text size="sm">{show.original_language?.toUpperCase()}</Text>
                        </Box>
                        <Box>
                          <Text size="sm" c="dimmed">Type</Text>
                          <Text size="sm">{show.type}</Text>
                        </Box>
                        {show.last_air_date && (
                          <Box>
                            <Text size="sm" c="dimmed">Last Air Date</Text>
                            <Text size="sm">{new Date(show.last_air_date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</Text>
                          </Box>
                        )}
                        <Box>
                          <Text size="sm" c="dimmed">Episode Runtime</Text>
                          <Text size="sm">{show.episode_run_time?.length ? show.episode_run_time.map((t) => formatRuntime(t)).join(", ") : "—"}</Text>
                        </Box>
                        {creatorNames && (
                          <Box style={{ gridColumn: "1 / -1" }}>
                            <Text size="sm" c="dimmed">Created by</Text>
                            <Text size="sm">{creatorNames}</Text>
                          </Box>
                        )}
                      </Box>
                    </Box>

                    {show.keywords?.results && show.keywords.results.length > 0 && (
                      <Box mb="xl">
                        <Text fw={600} size="lg" mb="sm">Keywords</Text>
                        <Group gap={4}>
                          {show.keywords.results.map((kw) => (
                            <Badge key={kw.id} variant="filled" radius="xl" size="sm" color="violet">
                              {kw.name}
                            </Badge>
                          ))}
                        </Group>
                      </Box>
                    )}

                    {watchProvidersContent && (
                      <Box mb="xl">
                        <Text fw={600} size="lg" mb="sm">Where to Watch</Text>
                        {watchProvidersContent}
                      </Box>
                    )}
                  </Box>
                ),
              }}
            </MovieTabs>

            {/* Similar */}
            <Box mt="xl">
              {similarTV && similarTV.length > 0 && (
                <SimilarMoviesRow
                  title="More Like This"
                  movies={similarTV.map((s) => ({
                    id: s.id,
                    title: s.title,
                    poster: s.poster_path ? (tmdbImage.poster(s.poster_path, "w342") ?? undefined) : undefined,
                    rating: s.vote_average,
                    year: s.release_date?.slice(0, 4) || "—",
                  }))}
                />
              )}
              {tvRecommendations && tvRecommendations.length > 0 && (
                <SimilarMoviesRow
                  title="Because You Watched"
                  subtitle={show.name}
                  movies={tvRecommendations.map((s) => ({
                    id: s.id,
                    title: s.title,
                    poster: s.poster_path ? (tmdbImage.poster(s.poster_path, "w342") ?? undefined) : undefined,
                    rating: s.vote_average,
                    year: s.release_date?.slice(0, 4) || "—",
                  }))}
                />
              )}
            </Box>
          </Box>

          {/* ─── Right Sidebar ─── */}
          <RightSidebar
            stats={sidebarStats}
            genres={show.genres}
            posts={communityPosts}
            onShare={handleShare}
          />
        </Group>
      </Box>

      {/* ─── Mobile Sticky Bottom Bar (above global MobileNav) ─── */}
      {isMobile && (
        <Box
          style={{
            position: "fixed",
            bottom: "calc(56px + env(safe-area-inset-bottom, 8px))",
            left: 0,
            right: 0,
            zIndex: 900,
            background: "rgba(11,11,15,0.95)",
            backdropFilter: "blur(16px)",
            borderTop: "1px solid rgba(255,255,255,0.06)",
            padding: "10px 16px",
            paddingBottom: "10px",
          }}
        >
          <Group justify="space-between">
            <Button
              variant="gradient"
              gradient={{ from: "violet", to: "pink" }}
              radius="md"
              size="md"
              style={{ flex: 1, fontWeight: 600 }}
              leftSection={<Play size={18} fill="white" />}
              onClick={handlePlayClick}
            >
              {continueWatching ? `Resume S${continueWatching.season} E${continueWatching.episode}` : "Play"}
            </Button>
            <ActionIcon
              variant="subtle"
              color="gray"
              size="xl"
              radius="xl"
              onClick={handleShare}
              style={{ background: "rgba(255,255,255,0.06)", width: 44, height: 44 }}
            >
              <Share2 size={18} />
            </ActionIcon>
            <ActionIcon
              variant="subtle"
              color="gray"
              size="xl"
              radius="xl"
              onClick={() => setIsFavorited((v) => !v)}
              style={{ background: "rgba(255,255,255,0.06)", width: 44, height: 44 }}
            >
              <Heart size={18} fill={isFavorited ? "currentColor" : "none"} color={isFavorited ? "var(--mantine-color-red-5)" : undefined} />
            </ActionIcon>
          </Group>
        </Box>
      )}
    </Box>
  );
}
