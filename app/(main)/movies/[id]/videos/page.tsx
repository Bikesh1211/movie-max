"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Box, Text, Title, Group } from "@mantine/core";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { MovieVideos } from "@/components/movies/MovieVideos";
import type { TMDBVideo } from "@/lib/tmdb/types";

export default function MovieVideosPage() {
  const { id } = useParams<{ id: string }>();
  const [videos, setVideos] = useState<TMDBVideo[]>([]);
  const [movieTitle, setMovieTitle] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/movies/${id}`)
      .then((r) => r.json())
      .then((json) => {
        if (json.data) {
          setVideos(json.data.videos || []);
          setMovieTitle(json.data.title || "");
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  return (
    <Box maw={960} mx="auto" px="md" py="lg">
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
