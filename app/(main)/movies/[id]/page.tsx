"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Badge,
  Box,
  Button,
  Group,
  Image,
  ScrollArea,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { Bookmark, ChevronRight, Share2, Star } from "lucide-react";

import { tmdbImage } from "@/lib/tmdb/client";
import type { TMDBCastMember, TMDBMovie } from "@/lib/tmdb/types";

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

export default function MovieDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [movie, setMovie] = useState<TMDBMovie | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/movies/${id}`)
      .then((r) => r.json())
      .then((json) => { setMovie(json.data); setLoading(false); })
      .catch(() => setLoading(false));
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

  if (!movie) {
    return <Box ta="center" py="xl"><Text c="dimmed">Movie not found</Text></Box>;
  }

  const backdrop = tmdbImage.backdrop(movie.backdrop_path);
  const poster = tmdbImage.poster(movie.poster_path, "w342");
  const director = movie.credits?.crew?.find((c) => c.job === "Director");
  const cast = movie.credits?.cast?.slice(0, 8) ?? [];
  return (
    <Box>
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
          <Image src={backdrop} alt={movie.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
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
                  <Image src={poster} alt={movie.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </Box>
              )}

              <Box style={{ flex: 1 }}>
                <Title order={1} style={{ fontFamily: "var(--font-display)", fontSize: 42, lineHeight: 1.1 }}>
                  {movie.title}
                </Title>
                <Group gap="xs" mt="xs">
                  <Text size="sm">{movie.release_date?.slice(0, 4) || "—"}</Text>
                  <Text size="sm" c="dimmed">·</Text>
                  <Text size="sm">{movie.adult ? "R" : "PG-13"}</Text>
                  <Text size="sm" c="dimmed">·</Text>
                  <Text size="sm">{formatRuntime(movie.runtime)}</Text>
                </Group>

                <Group gap={4} mt="xs">
                  {movie.genres?.map((g) => (
                    <Badge key={g.id} variant="outline" radius="xl" size="sm" color="gray">
                      {g.name}
                    </Badge>
                  ))}
                </Group>

                {movie.tagline && (
                  <Text size="sm" c="dimmed" mt="xs" fs="italic">{movie.tagline}</Text>
                )}

                <Group mt="md" gap="md">
                  <Group gap={4}>
                    <Star size={20} fill="var(--mantine-color-yellow-5)" color="var(--mantine-color-yellow-5)" />
                    <Text fw={700} size="lg">{movie.vote_average?.toFixed(1)}</Text>
                    <Text size="sm" c="dimmed">/ 10</Text>
                  </Group>

                  <Button variant="gradient" gradient={{ from: "#7c3aed", to: "#ec4899", deg: 135 }} radius="xl" leftSection={<Bookmark size={16} />}>
                    Watchlist
                  </Button>
                  <Button variant="outline" radius="xl" leftSection={<Star size={16} />}>Rate</Button>
                  <Button variant="subtle" radius="xl" leftSection={<Share2 size={16} />}>Share</Button>
                </Group>
              </Box>
            </div>
          </Box>
        </Box>
      </Box>

      <Box maw={1280} mx="auto" px="md" py="xl">
        <Stack>
          <Box mb="xl">
            <Text fw={600} size="lg" mb="sm">Synopsis</Text>
            <Text c="dimmed" style={{ lineHeight: 1.7 }}>
              {movie.overview || "No overview available."}
            </Text>
            {director && (
              <Text size="sm" c="cineSphereViolet" mt="xs" style={{ cursor: "pointer" }}>
                Directed by {director.name}
              </Text>
            )}
          </Box>

          {cast.length > 0 && (
            <Box mb="xl">
              <Group justify="space-between" mb="sm">
                <Text fw={600} size="lg">Cast</Text>
                <Text size="sm" c="dimmed" style={{ cursor: "pointer" }}>
                  Full Cast & Crew <ChevronRight size={14} />
                </Text>
              </Group>
              <ScrollArea>
                <Group gap="md" wrap="nowrap">
                  {cast.map((actor: TMDBCastMember) => (
                    <Box key={actor.id} ta="center" style={{ minWidth: 80 }}>
                      <Image src={tmdbImage.profile(actor.profile_path) ?? ""} alt={actor.name} w={72} h={72} radius="xl" style={{ objectFit: "cover", margin: "0 auto" }} />
                      <Text size="xs" fw={500} mt={4} lineClamp={1}>{actor.name}</Text>
                      <Text size="xs" c="dimmed" lineClamp={1}>{actor.character}</Text>
                    </Box>
                  ))}
                </Group>
              </ScrollArea>
            </Box>
          )}

          <Box mb="xl">
            <Text fw={600} size="lg" mb="sm">Details</Text>
            <Box style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <Box>
                <Text size="sm" c="dimmed">Original Language</Text>
                <Text size="sm">{movie.original_language?.toUpperCase()}</Text>
              </Box>
              <Box>
                <Text size="sm" c="dimmed">Status</Text>
                <Text size="sm">{movie.status}</Text>
              </Box>
            </Box>
          </Box>
        </Stack>
      </Box>
    </Box>
  );
}
