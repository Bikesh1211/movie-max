"use client";

import { useState } from "react";
import { Badge, Box, Button, Group, Image, Modal, Paper, SimpleGrid, Text } from "@mantine/core";
import { categorizeVideos, groupVideosByCategory, getYouTubeThumbnail, getYouTubeEmbedUrl } from "@/lib/video/helpers";
import { Play } from "lucide-react";
import Link from "next/link";

interface MovieVideosProps {
  movieId: number;
  videos: { key: string; name: string; site: string; type: string }[];
  compact?: boolean;
  maxPerCategory?: number;
}

export function MovieVideos({ movieId, videos, compact = true, maxPerCategory = 4 }: MovieVideosProps) {
  const [embedKey, setEmbedKey] = useState<string | null>(null);
  const categorized = categorizeVideos(videos);
  const groups = groupVideosByCategory(categorized);
  const total = categorized.length;

  if (total === 0) return null;

  if (compact) {
    const display = categorized.slice(0, 6);
    return (
      <>
        <Box mb="xl">
          <Group justify="space-between" mb="sm">
            <Text fw={600} size="lg">Videos</Text>
            <Text size="xs" c="dimmed">{total} videos</Text>
          </Group>
          <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="sm">
            {display.map((v) => (
              <VideoCard key={v.key} video={v} onPlay={setEmbedKey} />
            ))}
          </SimpleGrid>
          {total > 6 && (
            <Group justify="center" mt="sm">
              <Button
                component={Link}
                href={`/movies/${movieId}/videos`}
                variant="light"
                color="violet"
                size="xs"
                radius="xl"
              >
                View all {total} videos
              </Button>
            </Group>
          )}
        </Box>
        <VideoModal embedKey={embedKey} onClose={() => setEmbedKey(null)} />
      </>
    );
  }

  return (
    <>
      {groups.map((group) => {
        const display = group.videos.slice(0, maxPerCategory);
        return (
          <Box key={group.category} mb="xl">
            <Text fw={600} size="md" mb="sm">{group.category}</Text>
            <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="sm">
              {display.map((v) => (
                <VideoCard key={v.key} video={v} onPlay={setEmbedKey} />
              ))}
            </SimpleGrid>
          </Box>
        );
      })}
      <VideoModal embedKey={embedKey} onClose={() => setEmbedKey(null)} />
    </>
  );
}

function VideoCard({
  video,
  onPlay,
}: {
  video: { key: string; name: string; type: string; category: string };
  onPlay: (key: string) => void;
}) {
  return (
    <Paper
      radius="md"
      style={{
        overflow: "hidden",
        background: "var(--mantine-color-cineSphereDark-2)",
        cursor: "pointer",
        position: "relative",
      }}
      onClick={() => onPlay(video.key)}
    >
      <Box style={{ position: "relative", aspectRatio: "16/9", overflow: "hidden" }}>
        <Image
          src={getYouTubeThumbnail(video.key)}
          alt={video.name}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        <Box
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(0,0,0,0.3)",
            transition: "background 0.2s",
          }}
        >
          <Box
            style={{
              width: 44,
              height: 44,
              borderRadius: "50%",
              background: "rgba(99,102,241,0.9)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 4px 20px rgba(99,102,241,0.4)",
            }}
          >
            <Play size={20} color="white" fill="white" />
          </Box>
        </Box>
      </Box>
      <Box p="xs">
        <Text size="xs" lineClamp={1}>{video.name}</Text>
        <Badge variant="light" radius="xl" size="xs" color="violet" mt={2}>
          {video.category}
        </Badge>
      </Box>
    </Paper>
  );
}

function VideoModal({ embedKey, onClose }: { embedKey: string | null; onClose: () => void }) {
  return (
    <Modal
      opened={!!embedKey}
      onClose={onClose}
      size="xl"
      padding={0}
      withCloseButton={false}
      styles={{
        body: { background: "#000", borderRadius: 8, overflow: "hidden" },
      }}
    >
      {embedKey && (
        <Box style={{ position: "relative", aspectRatio: "16/9" }}>
          <iframe
            src={getYouTubeEmbedUrl(embedKey, true)}
            title="Video player"
            allow="autoplay; encrypted-media; fullscreen"
            style={{
              width: "100%",
              height: "100%",
              border: 0,
            }}
          />
        </Box>
      )}
    </Modal>
  );
}
