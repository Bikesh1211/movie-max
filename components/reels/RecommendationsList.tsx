"use client";

import { useEffect, useState } from "react";
import { Box, Text, Image, Group, Paper, Loader, Badge } from "@mantine/core";
import { Play, Star } from "lucide-react";
import { tmdbImage } from "@/lib/tmdb/client";
import type { TMDBMovieListItem } from "@/lib/tmdb/types";

interface RecommendationsListProps {
  onPlayTrailer: (movie: TMDBMovieListItem) => void;
}

export function RecommendationsList({ onPlayTrailer }: RecommendationsListProps) {
  const [movies, setMovies] = useState<TMDBMovieListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/movies?category=trending&page=1")
      .then((r) => r.json())
      .then((json) => setMovies((json.data || []).slice(0, 10)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Box style={{ display: "flex", gap: 8, overflowX: "auto", padding: "4px 0" }}>
        {Array.from({ length: 5 }).map((_, i) => (
          <Paper
            key={i}
            radius="md"
            style={{
              width: 100,
              height: 160,
              flexShrink: 0,
              background: "rgba(255,255,255,0.04)",
              border: "1px solid var(--mantine-color-default-border)",
            }}
          />
        ))}
      </Box>
    );
  }

  if (movies.length === 0) return null;

  return (
    <Box>
      <Group justify="space-between" mb={6}>
        <Text size="xs" c="dimmed" fw={500}>
          Trending Trailers
        </Text>
        <Badge size="xs" variant="light" color="violet">
          {movies.length}
        </Badge>
      </Group>
      <Box
        style={{
          display: "flex",
          gap: 8,
          overflowX: "auto",
          padding: "2px 0 4px",
          scrollbarWidth: "none",
        }}
      >
        {movies.map((movie) => (
          <Box
            key={movie.id}
            style={{
              flexShrink: 0,
              width: 100,
              cursor: "pointer",
              position: "relative",
            }}
            onClick={() => onPlayTrailer(movie)}
          >
            <Paper
              radius="md"
              style={{
                overflow: "hidden",
                background: "rgba(255,255,255,0.04)",
                border: "1px solid var(--mantine-color-default-border)",
                position: "relative",
              }}
            >
              <Image
                src={tmdbImage.poster(movie.poster_path, "w185") ?? "/placeholder-poster.svg"}
                alt={movie.title}
                w={100}
                h={150}
                fit="cover"
                fallbackSrc="/placeholder-poster.svg"
              />
              <Box
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "rgba(0,0,0,0.3)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: 0,
                  transition: "opacity 0.2s",
                }}
                className="rec-play-overlay"
              >
                <Box
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    background: "rgba(124,58,237,0.9)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Play size={16} fill="white" color="white" />
                </Box>
              </Box>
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
            </Paper>
            <Text size="10px" c="gray.5" fw={500} mt={4} lineClamp={1} ta="center">
              {movie.title}
            </Text>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
