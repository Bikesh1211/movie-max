"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Badge,
  Box,
  Group,
  Image,
  Paper,
  ScrollArea,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { Star } from "lucide-react";
import Link from "next/link";

import { tmdbImage } from "@/lib/tmdb/client";
import type {
  TMDBTVShow,
  TMDBTVSeason,
  TMDBCastMember,
  TMDBMovieImage,
} from "@/lib/tmdb/types";
import { MovieVideos } from "@/components/movies/MovieVideos";
import { MediaGallery } from "@/components/movies/MediaGallery";

function formatRuntime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
}

function formatSeasonEpisode(s: number, e: number): string {
  return `S${s.toString().padStart(2, "0")} · E${e.toString().padStart(2, "0")}`;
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
  const [show, setShow] = useState<TMDBTVShow | null>(null);
  const [loading, setLoading] = useState(true);
  const [backdrops, setBackdrops] = useState<TMDBMovieImage[]>([]);
  const [posters, setPosters] = useState<TMDBMovieImage[]>([]);
  const [mediaLoading, setMediaLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/tv/${id}`)
      .then((r) => r.json())
      .then((json) => { setShow(json.data); setLoading(false); })
      .catch(() => setLoading(false));
    fetch(`/api/tv/${id}/images`)
      .then((r) => r.json())
      .then((json) => {
        if (json.data) {
          setBackdrops(json.data.backdrops || []);
          setPosters(json.data.posters || []);
        }
        setMediaLoading(false);
      })
      .catch(() => setMediaLoading(false));
  }, [id]);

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
  const cast = show.credits?.cast?.slice(0, 8) ?? [];

  return (
    <Box>
      {/* ─── Backdrop Header ─── */}
      <Box
        style={{
          position: "relative",
          height: "60vh",
          minHeight: 400,
          maxHeight: 600,
          overflow: "hidden",
        }}
      >
        {backdrop ? (
          <Image src={backdrop} alt={show.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <Box style={{ width: "100%", height: "100%", background: "var(--mantine-color-cineSphereDark-2)" }} />
        )}
        <Box
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to top, var(--mantine-color-body) 0%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0.2) 100%)",
          }}
        />

        <Box style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "24px 24px 32px" }}>
          <Box maw={1280} mx="auto">
            <div style={{ display: "flex", gap: 24, alignItems: "flex-end" }}>
              {poster && (
                <Box visibleFrom="sm" style={{ flexShrink: 0, width: 200, height: 300, borderRadius: 12, overflow: "hidden", boxShadow: "0 8px 30px rgba(0,0,0,0.6)" }}>
                  <Image src={poster} alt={show.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </Box>
              )}

              <Box style={{ flex: 1 }}>
                <Title order={1} style={{ fontFamily: "var(--font-display)", fontSize: 42, lineHeight: 1.1 }}>
                  {show.name}
                </Title>
                <Group gap="xs" mt="xs">
                  <Text size="sm">{show.first_air_date?.slice(0, 4) || "—"}</Text>
                  {show.last_air_date && (
                    <>
                      <Text size="sm" c="dimmed">·</Text>
                      <Text size="sm">{show.last_air_date.slice(0, 4)}</Text>
                    </>
                  )}
                  <Text size="sm" c="dimmed">·</Text>
                  <Badge variant="outline" radius="sm" size="sm" color="gray">
                    {show.status === "Returning Series" ? "Ongoing" : show.status}
                  </Badge>
                  {avgRuntime > 0 && (
                    <>
                      <Text size="sm" c="dimmed">·</Text>
                      <Text size="sm">{formatRuntime(avgRuntime)}</Text>
                    </>
                  )}
                </Group>

                <Group gap="xs" mt="xs">
                  <Text size="sm">{show.number_of_seasons} {show.number_of_seasons === 1 ? "season" : "seasons"}</Text>
                  <Text size="sm" c="dimmed">·</Text>
                  <Text size="sm">{show.number_of_episodes} {show.number_of_episodes === 1 ? "episode" : "episodes"}</Text>
                </Group>

                <Group gap={4} mt="xs">
                  {show.genres?.map((g) => (
                    <Badge key={g.id} variant="outline" radius="xl" size="sm" color="gray">
                      {g.name}
                    </Badge>
                  ))}
                </Group>

                {show.tagline && (
                  <Text size="sm" c="dimmed" mt="xs" fs="italic">{show.tagline}</Text>
                )}

                <Group mt="md" gap="md">
                  <Group gap={4}>
                    <Star size={20} fill="var(--mantine-color-yellow-5)" color="var(--mantine-color-yellow-5)" />
                    <Text fw={700} size="lg">{show.vote_average?.toFixed(1)}</Text>
                    <Text size="sm" c="dimmed">/ 10</Text>
                  </Group>
                  {show.type && (
                    <Badge variant="light" radius="xl" size="sm" color="violet">{show.type}</Badge>
                  )}
                </Group>
              </Box>
            </div>
          </Box>
        </Box>
      </Box>

      {/* ─── Content ─── */}
      <Box maw={1280} mx="auto" px="md" py="xl">
        <Stack>

          {/* Synopsis */}
          <Box mb="xl">
            <Text fw={600} size="lg" mb="sm">Synopsis</Text>
            <Text c="dimmed" style={{ lineHeight: 1.7 }}>
              {show.overview || "No overview available."}
            </Text>
            {show.created_by && show.created_by.length > 0 && (
              <Text size="sm" c="cineSphereViolet" mt="xs">
                Created by{" "}
                {show.created_by.map((c, i) => (
                  <span key={c.id}>
                    {i > 0 && <span>, </span>}
                    <Link href={`/person/${c.id}`} style={{ color: "inherit", textDecoration: "none" }}>
                      {c.name}
                    </Link>
                  </span>
                ))}
              </Text>
            )}
          </Box>

          {/* Stats */}
          <Box mb="xl">
            <Text fw={600} size="lg" mb="sm">At a Glance</Text>
            <Group gap="md">
              <Paper p="md" radius="md" style={{ flex: 1, background: "var(--mantine-color-cineSphereDark-2)", minWidth: 140 }}>
                <Text size="xs" c="dimmed" tt="uppercase" fw={600}>Seasons</Text>
                <Text fw={700} size="xl" mt={4}>{show.number_of_seasons}</Text>
              </Paper>
              <Paper p="md" radius="md" style={{ flex: 1, background: "var(--mantine-color-cineSphereDark-2)", minWidth: 140 }}>
                <Text size="xs" c="dimmed" tt="uppercase" fw={600}>Episodes</Text>
                <Text fw={700} size="xl" mt={4}>{show.number_of_episodes}</Text>
              </Paper>
              <Paper p="md" radius="md" style={{ flex: 1, background: "var(--mantine-color-cineSphereDark-2)", minWidth: 140 }}>
                <Text size="xs" c="dimmed" tt="uppercase" fw={600}>Status</Text>
                <Text fw={700} size="xl" mt={4}>{show.in_production ? "Active" : show.status}</Text>
              </Paper>
            </Group>
          </Box>

          {/* Cast */}
          {cast.length > 0 && (
            <Box mb="xl">
              <Text fw={600} size="lg" mb="sm">Cast</Text>
              <ScrollArea>
                <Group gap="md" wrap="nowrap">
                  {cast.map((actor: TMDBCastMember) => (
                    <Box key={actor.id} ta="center" style={{ minWidth: 80 }}>
                      <Link href={`/person/${actor.id}`} style={{ textDecoration: "none" }}>
                        <Image src={tmdbImage.profile(actor.profile_path) ?? ""} alt={actor.name} w={72} h={72} radius="xl" style={{ objectFit: "cover", margin: "0 auto" }} />
                        <Text size="xs" fw={500} mt={4} lineClamp={1}>{actor.name}</Text>
                      </Link>
                      <Text size="xs" c="dimmed" lineClamp={1}>{actor.character}</Text>
                    </Box>
                  ))}
                </Group>
              </ScrollArea>
            </Box>
          )}

          {/* Networks & Production */}
          {show.networks && show.networks.length > 0 && (
            <Box mb="xl">
              <Text fw={600} size="lg" mb="sm">Networks</Text>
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
            </Box>
          )}

          {/* Seasons */}
          {show.seasons && show.seasons.length > 0 && (
            <Box mb="xl">
              <Text fw={600} size="lg" mb="sm">Seasons</Text>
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
                <Text size="sm" c="dimmed">Status</Text>
                <Text size="sm">{show.status}</Text>
              </Box>
              <Box>
                <Text size="sm" c="dimmed">Type</Text>
                <Text size="sm">{show.type}</Text>
              </Box>
              <Box>
                <Text size="sm" c="dimmed">First Air Date</Text>
                <Text size="sm">{show.first_air_date ? new Date(show.first_air_date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "—"}</Text>
              </Box>
              {show.last_air_date && (
                <Box>
                  <Text size="sm" c="dimmed">Last Air Date</Text>
                  <Text size="sm">{new Date(show.last_air_date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</Text>
                </Box>
              )}
              <Box>
                <Text size="sm" c="dimmed">Origin Countries</Text>
                <Text size="sm">{show.origin_country?.join(", ") || "—"}</Text>
              </Box>
              {show.episode_run_time && show.episode_run_time.length > 0 && (
                <Box>
                  <Text size="sm" c="dimmed">Episode Runtime</Text>
                  <Text size="sm">{show.episode_run_time.map((t) => formatRuntime(t)).join(", ")}</Text>
                </Box>
              )}
            </Box>
          </Box>

          {/* Keywords */}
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

          {/* Streaming Providers */}
          {show.watchProviders && Object.keys(show.watchProviders).length > 0 && (
            <Box mb="xl">
              <Text fw={600} size="lg" mb="sm">Where to Watch</Text>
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
                        <Box key={`${p.provider_name}-${i}`}>
                          <Image
                            src={tmdbImage.logo(p.logo_path, "w92")}
                            alt={p.provider_name}
                            w={40}
                            h={40}
                            radius="md"
                            style={{ objectFit: "cover" }}
                          />
                        </Box>
                      ))}
                    </Group>
                  </Box>
                );
              })}
            </Box>
          )}

          {/* Videos */}
          {!loading && show?.videos && show.videos.length > 0 && (
            <MovieVideos movieId={Number(id)} videos={show.videos} compact />
          )}

          {/* Media */}
          {!mediaLoading && (backdrops.length > 0 || posters.length > 0) && (
            <MediaGallery
              movieId={Number(id)}
              backdrops={backdrops}
              posters={posters}
              compact
              kind="tv"
            />
          )}
        </Stack>
      </Box>
    </Box>
  );
}
