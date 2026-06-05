"use client";

import { useParams } from "next/navigation";
import {
  Badge,
  Box,
  Button,
  Group,
  Image,
  Paper,
  ScrollArea,
  Stack,
  Text,
  Title,
  Tooltip,
} from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { tmdbImage } from "@/lib/tmdb/client";
import { api } from "@/lib/queries/client";
import { useTVDetail } from "@/lib/queries/tv";
import type {
  TMDBTVShow,
  TMDBTVSeason,
  TMDBCastMember,
  TMDBMovieImage,
} from "@/lib/tmdb/types";
import { MovieVideos } from "@/components/movies/MovieVideos";
import { MediaGallery } from "@/components/movies/MediaGallery";
import { StreamPlayer } from "@/components/streaming/StreamPlayer";
import { MovieHero } from "@/components/movies/MovieHero";
import { MovieTabs, OverviewTab, CastTab, MediaTab, DiscussionsTab } from "@/components/movies/MovieTabs";
import { FloatingActionPanel } from "@/components/movies/FloatingActionPanel";
import { RightSidebar } from "@/components/movies/RightSidebar";
import { SimilarMoviesRow } from "@/components/movies/SimilarMoviesRow";
import { WatchPartyCreate } from "@/components/movies/WatchPartyCreate";
import { getSidebarStats, getCommunityPosts } from "@/lib/mock-data";
import { ChevronRight, ExternalLink, Sparkles } from "lucide-react";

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
  const { data: showData, isLoading: loading } = useTVDetail(Number(id));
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

  const seasonsContent = show.seasons && show.seasons.filter((s) => s.season_number > 0).length > 0 ? (
    <ScrollArea>
      <Group gap="md" wrap="nowrap">
        {show.seasons
          .filter((s) => s.season_number > 0)
          .map((season: TMDBTVSeason) => (
            <Paper
              key={season.id}
              p="sm"
              radius="md"
              style={{
                minWidth: 160,
                background: "var(--mantine-color-cineSphereDark-2)",
                flexShrink: 0,
              }}
            >
              {season.poster_path ? (
                <Image
                  src={tmdbImage.poster(season.poster_path, "w154")}
                  alt={season.name}
                  h={120}
                  w="auto"
                  radius="sm"
                  style={{ objectFit: "cover", marginBottom: 8 }}
                />
              ) : (
                <Box style={{ height: 120, background: "var(--mantine-color-cineSphereDark-3)", borderRadius: 4, marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Text size="xs" c="dimmed">{season.name}</Text>
                </Box>
              )}
              <Text size="sm" fw={500} lineClamp={1}>{season.name}</Text>
              <Text size="xs" c="dimmed">
                {season.episode_count} {season.episode_count === 1 ? "episode" : "episodes"}
                {season.air_date ? ` · ${season.air_date.slice(0, 4)}` : ""}
              </Text>
            </Paper>
          ))}
      </Group>
    </ScrollArea>
  ) : null;

  return (
    <Box>
      {/* ─── Premium Cinematic Hero ─── */}
      <MovieHero
        tmdbId={Number(id)}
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
      />

      {/* ─── Content: Main + Sidebar ─── */}
      <Box maw={1280} mx="auto" px="md" py="xl">
        <Group align="flex-start" gap="xl">
          {/* ─── Main Content ─── */}
          <Box style={{ flex: 1, minWidth: 0 }}>
            {/* Watch Party */}
            <WatchPartyCreate
              movieTvId={Number(id)}
              kind="tv"
              title={show.name}
            />

            {/* Trailers */}
            {!loading && show?.videos && show.videos.length > 0 && (
              <Box mb="xl">
                <MovieVideos movieId={Number(id)} videos={show.videos} compact />
              </Box>
            )}

            {/* ─── Premium Tabs ─── */}
            <MovieTabs
              tabs={[
                { id: "overview", label: "Overview" },
                { id: "cast", label: "Cast", count: allCast.length },
                { id: "seasons", label: "Seasons", count: show.seasons?.filter((s) => s.season_number > 0).length },
                { id: "discussions", label: "Discussions", count: communityPosts.length },
                { id: "media", label: "Media", count: backdrops.length + posters.length },
              ]}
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
                  />
                ),
                seasons: (
                  <Box>
                    <Text fw={600} size="lg" mb="md">Seasons ({show.number_of_seasons})</Text>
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
                    {seasonsContent && (
                      <Box mb="xl">
                        <Text size="sm" c="dimmed" tt="uppercase" fw={600} mb="sm">All Seasons</Text>
                        {seasonsContent}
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
                discussions: (
                  <DiscussionsTab discussions={communityPosts} />
                ),
                media: (
                  <MediaTab
                    backdrops={backdrops}
                    posters={posters}
                    kind="tv"
                    movieId={Number(id)}
                  />
                ),
              }}
            </MovieTabs>

            {/* Similar */}
            <Box mt="xl">
              <SimilarMoviesRow
                title="Because You Watched"
                subtitle={show.name}
                movies={[]}
              />
            </Box>
          </Box>

          {/* ─── Right Sidebar ─── */}
          <RightSidebar
            stats={sidebarStats}
            genres={show.genres}
          />
        </Group>
      </Box>

      {/* ─── Floating Action Panel ─── */}
      <FloatingActionPanel
        onDiscuss={() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" })}
        onShare={() => {
          if (navigator.share) {
            navigator.share({ title: show.name, url: window.location.href });
          }
        }}
      />
    </Box>
  );
}
