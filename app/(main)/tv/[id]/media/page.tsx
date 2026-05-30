"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Box, Text, Title, Group } from "@mantine/core";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { MediaGallery } from "@/components/movies/MediaGallery";
import type { TMDBMovieImage } from "@/lib/tmdb/types";

export default function TVMediaPage() {
  const { id } = useParams<{ id: string }>();
  const [backdrops, setBackdrops] = useState<TMDBMovieImage[]>([]);
  const [posters, setPosters] = useState<TMDBMovieImage[]>([]);
  const [showTitle, setShowTitle] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`/api/tv/${id}`).then((r) => r.json()),
      fetch(`/api/tv/${id}/images`).then((r) => r.json()),
    ])
      .then(([showJson, imgJson]) => {
        if (showJson.data) setShowTitle(showJson.data.name || "");
        if (imgJson.data) {
          setBackdrops(imgJson.data.backdrops || []);
          setPosters(imgJson.data.posters || []);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  return (
    <Box maw={960} mx="auto" px="md" py="lg">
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
