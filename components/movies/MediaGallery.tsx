"use client";

import { useState } from "react";
import { Box, Button, Group, Image, Modal, Paper, SimpleGrid, Text } from "@mantine/core";
import { tmdbImage } from "@/lib/tmdb/client";
import type { TMDBMovieImage } from "@/lib/tmdb/types";
import Link from "next/link";

interface MediaGalleryProps {
  movieId: number;
  backdrops: TMDBMovieImage[];
  posters: TMDBMovieImage[];
  compact?: boolean;
  kind: "movie" | "tv";
}

export function MediaGallery({ movieId, backdrops, posters, compact = true, kind }: MediaGalleryProps) {
  const total = backdrops.length + posters.length;
  const [fullImg, setFullImg] = useState<string | null>(null);

  if (total === 0) return null;

  if (compact) {
    const items = [
      ...posters.slice(0, 3).map((p) => ({ url: tmdbImage.poster(p.file_path, "w342")!, label: "Poster" })),
      ...backdrops.slice(0, 3).map((b) => ({ url: tmdbImage.backdrop(b.file_path, "w780")!, label: "Wallpaper" })),
    ].slice(0, 4);

    return (
      <>
        <Box mb="xl">
          <Group justify="space-between" mb="sm">
            <Text fw={600} size="lg">Media</Text>
            <Text size="xs" c="dimmed">{total} images</Text>
          </Group>
          <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="sm">
            {items.map((item, i) => (
              <Paper
                key={i}
                radius="md"
                style={{
                  overflow: "hidden",
                  background: "var(--mantine-color-cineSphereDark-2)",
                  cursor: "pointer",
                  aspectRatio: item.label === "Poster" ? "2/3" : "16/9",
                }}
                onClick={() => setFullImg(item.url)}
              >
                <Image
                  src={item.url}
                  alt={item.label}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </Paper>
            ))}
          </SimpleGrid>
          {total > 4 && (
            <Group justify="center" mt="sm">
              <Button
                component={Link}
                href={`/${kind === "movie" ? "movies" : "tv"}/${movieId}/media`}
                variant="light"
                color="violet"
                size="xs"
                radius="xl"
              >
                View all {total} images
              </Button>
            </Group>
          )}
        </Box>
        <ImageModal src={fullImg} onClose={() => setFullImg(null)} />
      </>
    );
  }

  return (
    <>
      {posters.length > 0 && (
        <Box mb="xl">
          <Text fw={600} size="md" mb="sm">Posters ({posters.length})</Text>
          <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="sm">
            {posters.map((p, i) => (
              <Paper
                key={i}
                radius="md"
                style={{
                  overflow: "hidden",
                  background: "var(--mantine-color-cineSphereDark-2)",
                  cursor: "pointer",
                  aspectRatio: "2/3",
                }}
                onClick={() => setFullImg(tmdbImage.poster(p.file_path, "original")!)}
              >
                <Image
                  src={tmdbImage.poster(p.file_path, "w342")}
                  alt={`Poster ${i + 1}`}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </Paper>
            ))}
          </SimpleGrid>
        </Box>
      )}

      {backdrops.length > 0 && (
        <Box mb="xl">
          <Text fw={600} size="md" mb="sm">Wallpapers ({backdrops.length})</Text>
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
            {backdrops.map((b, i) => (
              <Paper
                key={i}
                radius="md"
                style={{
                  overflow: "hidden",
                  background: "var(--mantine-color-cineSphereDark-2)",
                  cursor: "pointer",
                  aspectRatio: "16/9",
                }}
                onClick={() => setFullImg(tmdbImage.backdrop(b.file_path, "original")!)}
              >
                <Image
                  src={tmdbImage.backdrop(b.file_path, "w780")}
                  alt={`Wallpaper ${i + 1}`}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </Paper>
            ))}
          </SimpleGrid>
        </Box>
      )}

      <ImageModal src={fullImg} onClose={() => setFullImg(null)} />
    </>
  );
}

function ImageModal({ src, onClose }: { src: string | null; onClose: () => void }) {
  return (
    <Modal
      opened={!!src}
      onClose={onClose}
      size="90vw"
      padding={0}
      withCloseButton={false}
      styles={{
        body: { background: "#000", borderRadius: 8, overflow: "hidden" },
      }}
    >
      {src && (
        <Box style={{ position: "relative", width: "100%", maxHeight: "90vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Image
            src={src}
            alt="Full size image"
            style={{ maxWidth: "100%", maxHeight: "90vh", objectFit: "contain" }}
          />
        </Box>
      )}
    </Modal>
  );
}
