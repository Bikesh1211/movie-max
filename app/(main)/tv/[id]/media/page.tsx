"use client";

import { useParams } from "next/navigation";
import { Box, Text, Title, Group } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/queries/client";
import { MediaGallery } from "@/components/movies/MediaGallery";
import type { TMDBMovieImage } from "@/lib/tmdb/types";

export default function TVMediaPage() {
  const { id } = useParams<{ id: string }>();
  const { data: showData } = useQuery({
    queryKey: ["tv-detail", id],
    queryFn: () => api<{ data: { name: string } }>(`/api/tv/${id}`),
    select: (res) => res.data,
  });
  const { data: imagesData, isLoading: loading } = useQuery({
    queryKey: ["tv-images", id],
    queryFn: () =>
      api<{ data: { backdrops: TMDBMovieImage[]; posters: TMDBMovieImage[] } }>(
        `/api/tv/${id}/images`,
      ),
    select: (res) => res.data,
  });

  const showTitle = showData?.name ?? "";
  const backdrops = imagesData?.backdrops ?? [];
  const posters = imagesData?.posters ?? [];

  return (
    <Box maw={960} mx="auto" px="var(--cine-gutter)" py="lg">
      <Group mb="lg">
        <Link
          href={`/tv/${id}`}
          style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--mantine-color-violet-4)", textDecoration: "none" }}
        >
          <ArrowLeft size={18} />
          <Text size="sm">Back to {showTitle || "TV show"}</Text>
        </Link>
      </Group>

      <Title order={2} mb="md">Media</Title>

      {loading ? (
        <Text c="dimmed" size="sm">Loading images...</Text>
      ) : (
        <MediaGallery movieId={Number(id)} backdrops={backdrops} posters={posters} compact={false} kind="tv" />
      )}
    </Box>
  );
}
