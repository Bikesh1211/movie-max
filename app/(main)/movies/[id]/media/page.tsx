"use client";

import { useParams } from "next/navigation";
import { Box, Text, Title, Group } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/queries/client";
import { MediaGallery } from "@/components/movies/MediaGallery";
import type { TMDBMovieImage } from "@/lib/tmdb/types";

export default function MovieMediaPage() {
  const { id } = useParams<{ id: string }>();
  const { data: movieData } = useQuery({
    queryKey: ["movie-detail", id],
    queryFn: () => api<{ data: { title: string } }>(`/api/movies/${id}`),
    select: (res) => res.data,
  });
  const { data: imagesData, isLoading: loading } = useQuery({
    queryKey: ["movie-images", id],
    queryFn: () =>
      api<{ data: { backdrops: TMDBMovieImage[]; posters: TMDBMovieImage[] } }>(
        `/api/movies/${id}/images`,
      ),
    select: (res) => res.data,
  });

  const movieTitle = movieData?.title ?? "";
  const backdrops = imagesData?.backdrops ?? [];
  const posters = imagesData?.posters ?? [];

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

      <Title order={2} mb="md">Media</Title>

      {loading ? (
        <Text c="dimmed" size="sm">Loading images...</Text>
      ) : (
        <MediaGallery movieId={Number(id)} backdrops={backdrops} posters={posters} compact={false} kind="movie" />
      )}
    </Box>
  );
}
