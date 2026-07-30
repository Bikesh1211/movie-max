"use client";

import { useParams } from "next/navigation";
import { Box, Text, Title, Group } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/queries/client";
import { MovieVideos } from "@/components/movies/MovieVideos";
import type { TMDBVideo } from "@/lib/tmdb/types";

export default function MovieVideosPage() {
  const { id } = useParams<{ id: string }>();
  const { data: movieData, isLoading: loading } = useQuery({
    queryKey: ["movie-detail", id],
    queryFn: () =>
      api<{ data: { title: string; videos: TMDBVideo[] } }>(`/api/movies/${id}`),
    select: (res) => res.data,
  });

  const movieTitle = movieData?.title ?? "";
  const videos = movieData?.videos ?? [];

  return (
    <Box maw={960} mx="auto" px="var(--cine-gutter)" py="lg">
      <Group mb="lg">
        <Link
          href={`/movies/${id}`}
          style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--mantine-color-violet-4)", textDecoration: "none" }}
        >
          <ArrowLeft size={18} />
          <Text size="sm">Back to {movieTitle || "movie"}</Text>
        </Link>
      </Group>

      <Title order={2} mb="md">Videos</Title>

      {loading ? (
        <Text c="dimmed" size="sm">Loading videos...</Text>
      ) : (
        <MovieVideos movieId={Number(id)} videos={videos} compact={false} />
      )}
    </Box>
  );
}
