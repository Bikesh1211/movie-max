"use client";

import { useEffect, useRef, useState } from "react";
import {
  Box,
  Card,
  Group,
  Image,
  SimpleGrid,
  Text,
  Title,
  Badge,
} from "@mantine/core";
import { Waves, Star } from "lucide-react";
import Link from "next/link";
import { useContentFilter } from "@/lib/hooks/useContentFilter";

const IMG_BASE = "https://image.tmdb.org/t/p";

interface MoviePoster {
  id: number;
  title: string;
  posterPath: string | null;
  releaseDate: string;
  voteAverage: number;
  genreIds: number[];
}

const GENRE_NAMES: Record<number, string> = {
  28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy",
  80: "Crime", 99: "Documentary", 18: "Drama", 10751: "Family",
  14: "Fantasy", 36: "History", 27: "Horror", 10402: "Music",
  9648: "Mystery", 10749: "Romance", 878: "Sci-Fi", 10770: "TV Movie",
  53: "Thriller", 10752: "War", 37: "Western",
};

const PAGE_SIZE = 20;

export function MovieSurfer() {
  const maxRating = useContentFilter();
  const [movies, setMovies] = useState<MoviePoster[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMovies([]);
    setPage(1);
    setHasMore(true);
  }, [maxRating]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const params = new URLSearchParams({
      category: "popular",
      page: String(page),
    });
    if (maxRating) params.set("maxRating", maxRating);

    fetch(`/api/movies?${params}`)
      .then((r) => r.json())
      .then((json) => {
        if (cancelled) return;
        const results: MoviePoster[] = (json.data || []).map((m: Record<string, unknown>) => ({
          id: m.id as number,
          title: m.title as string,
          posterPath: m.poster_path as string | null,
          releaseDate: m.release_date as string,
          voteAverage: m.vote_average as number,
          genreIds: (m.genre_ids || []) as number[],
        }));
        setMovies((prev) => (page === 1 ? results : [...prev, ...results]));
        setHasMore(results.length === PAGE_SIZE);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    return () => { cancelled = true; };
  }, [page, maxRating]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          setPage((p) => p + 1);
        }
      },
      { rootMargin: "400px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, loading]);

  return (
    <Box px="md" maw={1200} mx="auto" mt="xl">
      <Group gap="sm" mb="md">
        <Box
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            background: "linear-gradient(135deg, #06b6d4, #0891b2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Waves size={16} color="white" />
        </Box>
        <Title order={3} style={{ fontFamily: "var(--font-display)" }}>
          Movie Surfer
        </Title>
        <Text size="sm" c="dimmed">
          Keep scrolling to discover more
        </Text>
      </Group>

      <SimpleGrid cols={{ base: 2, sm: 3, md: 4, lg: 5, xl: 6 }} spacing="md">
        {movies.map((m) => (
          <Card
            key={`${m.id}-${page}`}
            component={Link}
            href={`/movies/${m.id}`}
            padding={0}
            radius="lg"
            style={{ overflow: "hidden", textDecoration: "none" }}
          >
            <Card.Section>
              <Image
                src={m.posterPath ? `${IMG_BASE}/w342${m.posterPath}` : "/placeholder-poster.svg"}
                alt={m.title}
                height={260}
                fit="cover"
              />
            </Card.Section>
            <Box p="xs">
              <Text fw={600} size="sm" lineClamp={1} c="white">
                {m.title}
              </Text>
              <Group gap={4} mt={2}>
                <Text size="xs" c="dimmed">{m.releaseDate?.slice(0, 4) || "—"}</Text>
                <Text size="xs" c="dimmed">·</Text>
                <Star size={10} color="#f59e0b" />
                <Text size="xs" c="yellow">{m.voteAverage?.toFixed(1)}</Text>
              </Group>
              <Group gap={4} mt={4}>
                {m.genreIds.slice(0, 2).map((id) => (
                  <Badge key={id} size="xs" variant="light" color="gray" style={{ textTransform: "none" }}>
                    {GENRE_NAMES[id] || ""}
                  </Badge>
                ))}
              </Group>
            </Box>
          </Card>
        ))}
      </SimpleGrid>

      <div ref={sentinelRef} style={{ height: 1 }} />

      {loading && (
        <Text ta="center" c="dimmed" py="md" size="sm">
          Loading more movies...
        </Text>
      )}

      {!hasMore && !loading && movies.length > 0 && (
        <Text ta="center" c="dimmed" py="md" size="sm">
          You've seen them all!
        </Text>
      )}
    </Box>
  );
}
