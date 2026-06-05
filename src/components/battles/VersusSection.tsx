"use client";

import { useEffect, useState } from "react";
import { Box, Group, Image, Paper, ScrollArea, Text } from "@mantine/core";
import Link from "next/link";
import { Swords } from "lucide-react";
import { tmdbImage } from "@/lib/tmdb/client";

interface ActiveMatchup {
  id: string;
  battleId: string;
  battleTitle: string;
  movieA: { id: number; title: string; posterPath: string | null };
  movieB: { id: number; title: string; posterPath: string | null };
}

interface VersusSectionProps {
  movieId: number;
}

export function VersusSection({ movieId }: VersusSectionProps) {
  const [matchups, setMatchups] = useState<ActiveMatchup[]>([]);

  useEffect(() => {
    fetch(`/api/battles?movieId=${movieId}&tab=trending&limit=5`)
      .then((r) => r.json())
      .then((json) => setMatchups(json.data || []))
      .catch(() => {});
  }, [movieId]);

  if (matchups.length === 0) return null;

  return (
    <Box mb="xl">
      <Group gap="sm" mb="sm">
        <Swords size={20} style={{ color: "var(--mantine-color-cineSphereViolet-5)" }} />
        <Text fw={600} size="lg">Versus</Text>
      </Group>
      <ScrollArea>
        <Group gap="md" wrap="nowrap">
          {matchups.map((m) => (
            <Paper
              key={m.id}
              component={Link}
              href={`/battles/${m.battleId}`}
              p="sm"
              radius="md"
              withBorder
              style={{
                minWidth: 220,
                cursor: "pointer",
                textDecoration: "none",
                color: "inherit",
                display: "block",
              }}
            >
              <Text size="xs" fw={600} mb="xs" lineClamp={1}>{m.battleTitle}</Text>
              <Group gap="xs" justify="center" wrap="nowrap">
                <MiniPoster url={m.movieA.posterPath} title={m.movieA.title} />
                <Text size="sm" fw={900} c="dimmed">VS</Text>
                <MiniPoster url={m.movieB.posterPath} title={m.movieB.title} />
              </Group>
            </Paper>
          ))}
        </Group>
      </ScrollArea>
    </Box>
  );
}

function MiniPoster({ url, title }: { url: string | null; title: string }) {
  const posterUrl = tmdbImage.poster(url, "w92");
  return (
    <Box style={{ width: 48, height: 72, borderRadius: 6, overflow: "hidden", flexShrink: 0 }}>
      {posterUrl ? (
        <Image src={posterUrl} alt={title} w={48} h={72} style={{ objectFit: "cover" }} />
      ) : (
        <Box style={{ width: 48, height: 72, background: "var(--mantine-color-cineSphereDark-3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Text size="xs" c="dimmed" ta="center" px={2} style={{ fontSize: 8 }}>{title}</Text>
        </Box>
      )}
    </Box>
  );
}
