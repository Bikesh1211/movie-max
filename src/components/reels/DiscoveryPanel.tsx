"use client";

import { useState, useEffect, useCallback } from "react";
import { Box, Text, Group, Image, Loader, Badge } from "@mantine/core";
import { Film, Play, Star } from "lucide-react";
import { MovieSearchInput } from "@/components/reels/MovieSearchInput";
import { tmdbImage } from "@/lib/tmdb/client";
import type { TMDBMovieListItem } from "@/lib/tmdb/types";

interface DiscoveryPanelProps {
  onPlayReel?: (movie: {
    id: number;
    title: string;
    poster_path: string | null;
    backdrop_path: string | null;
    overview: string | null;
    vote_average: number;
    release_date: string | null;
    genre_ids: number[];
  }, trailerKey: string) => void;
}

export function DiscoveryPanel({ onPlayReel }: DiscoveryPanelProps) {
  const [movies, setMovies] = useState<TMDBMovieListItem[]>([]);
  const [gridLoading, setGridLoading] = useState(true);

  useEffect(() => {
    fetch("/api/movies?category=trending&page=1")
      .then((r) => r.json())
      .then((json) => setMovies((json.data || []).slice(0, 30)))
      .catch(() => {})
      .finally(() => setGridLoading(false));
  }, []);

  const fetchTrailerForMovie = useCallback(
    async (movie: TMDBMovieListItem) => {
      const res = await fetch(`/api/movies/${movie.id}`);
      const json = await res.json();
      const videos = json?.data?.videos || [];
      const trailer = videos.find(
        (v: { site: string; type: string; key: string }) =>
          v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser"),
      );
      return trailer?.key || null;
    },
    [],
  );

  const handlePlayMovie = useCallback(
    async (movie: TMDBMovieListItem) => {
      const trailerKey = await fetchTrailerForMovie(movie);
      if (trailerKey) {
        onPlayReel?.(movie, trailerKey);
      }
    },
    [fetchTrailerForMovie, onPlayReel],
  );

  return (
    <Box
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "var(--mantine-color-cineSphereDark-0)",
      }}
    >
      {/* Header */}
      <Box
        px="md"
        pt="sm"
        pb={8}
        style={{
          borderBottom: "1px solid var(--mantine-color-default-border)",
          flexShrink: 0,
        }}
      >
        <Group justify="space-between" mb="xs">
          <Group gap={6}>
            <Film size={16} />
            <Text size="sm" fw={600}>
              Discover
            </Text>
          </Group>
        </Group>
        <MovieSearchInput onSelectMovie={handlePlayMovie} />
      </Box>

      {/* Grid of movie posters (takes remaining space) */}
      <Box
        px="md"
        pb="md"
        pt="sm"
        style={{
          flex: 1,
          overflowY: "auto",
        }}
      >
        <Text size="xs" c="dimmed" fw={500} mb={8}>
          Trending Movies
        </Text>

        {gridLoading ? (
          <Box style={{ display: "flex", justifyContent: "center", padding: 24 }}>
            <Loader size="sm" color="violet" />
          </Box>
        ) : (
          <Box
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))",
              gap: 8,
            }}
          >
            {movies.map((movie) => (
              <Box
                key={movie.id}
                className="poster-cell"
                style={{
                  cursor: "pointer",
                  position: "relative",
                  borderRadius: 8,
                  overflow: "hidden",
                  aspectRatio: "2/3",
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid var(--mantine-color-default-border)",
                  transition: "transform 0.15s, box-shadow 0.15s",
                }}
                onClick={() => handlePlayMovie(movie)}
              >
                <Image
                  src={tmdbImage.poster(movie.poster_path, "w185") ?? "/placeholder-poster.svg"}
                  alt={movie.title}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                  fallbackSrc="/placeholder-poster.svg"
                />

                {/* Hover overlay */}
                <Box
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "rgba(0,0,0,0.5)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: 0,
                    transition: "opacity 0.2s",
                    gap: 4,
                  }}
                  className="poster-overlay"
                >
                  <Box
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: "50%",
                      background: "rgba(99,102,241,0.9)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Play size={14} fill="white" color="white" />
                  </Box>
                  <Text size="9px" c="white" fw={500} ta="center" px={4} lineClamp={2}>
                    {movie.title}
                  </Text>
                </Box>

                {/* Rating badge */}
                {movie.vote_average > 0 && (
                  <Badge
                    size="xs"
                    color="yellow"
                    variant="filled"
                    style={{
                      position: "absolute",
                      top: 4,
                      right: 4,
                      pointerEvents: "none",
                      padding: "0 4px",
                    }}
                  >
                    <Group gap={2}>
                      <Star size={8} fill="black" />
                      {movie.vote_average.toFixed(1)}
                    </Group>
                  </Badge>
                )}
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
}
