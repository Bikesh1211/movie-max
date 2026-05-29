"use client";

import { Box, Button, Group, Image, Paper, Text } from "@mantine/core";
import { tmdbImage } from "@/lib/tmdb/client";
import type { BattleMatchupDetail } from "@/lib/types";

interface MatchupVoteProps {
  matchup: BattleMatchupDetail;
  onVote: (matchupId: string, chosenMovieId: number) => void;
  loading?: boolean;
}

export function MatchupVote({ matchup, onVote, loading }: MatchupVoteProps) {
  return (
    <Paper p="lg" radius="lg" style={{ background: "var(--mantine-color-cineSphereDark-2)" }}>
      <Text ta="center" size="lg" fw={700} mb="lg" style={{ fontFamily: "var(--font-display)" }}>
        Which movie is better?
      </Text>
      <Group justify="center" gap="xl" wrap="nowrap">
        <MovieOption
          movie={matchup.movieA}
          onSelect={() => onVote(matchup.id, matchup.movieA.id)}
          loading={loading}
          side="left"
        />
        <Text size="xl" fw={900} c="dimmed" style={{ fontFamily: "var(--font-display)" }}>
          VS
        </Text>
        <MovieOption
          movie={matchup.movieB}
          onSelect={() => onVote(matchup.id, matchup.movieB.id)}
          loading={loading}
          side="right"
        />
      </Group>
    </Paper>
  );
}

interface MovieOptionProps {
  movie: { id: number; title: string; posterPath: string | null };
  onSelect: () => void;
  loading?: boolean;
  side: "left" | "right";
}

function MovieOption({ movie, onSelect, loading, side }: MovieOptionProps) {
  const posterUrl = tmdbImage.poster(movie.posterPath, "w185");
  return (
    <Box ta="center" style={{ flex: 1, maxWidth: 200 }}>
      <Box
        style={{
          width: "100%",
          aspectRatio: "2/3",
          borderRadius: 12,
          overflow: "hidden",
          cursor: "pointer",
          transition: "transform 0.2s, box-shadow 0.2s",
          border: "2px solid transparent",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.03)";
          e.currentTarget.style.boxShadow = "0 8px 30px rgba(124, 58, 237, 0.3)";
          e.currentTarget.style.borderColor = "var(--mantine-color-cineSphereViolet-5)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "scale(1)";
          e.currentTarget.style.boxShadow = "none";
          e.currentTarget.style.borderColor = "transparent";
        }}
        onClick={onSelect}
      >
        {posterUrl ? (
          <Image src={posterUrl} alt={movie.title} w="100%" h="100%" style={{ objectFit: "cover" }} />
        ) : (
          <Box style={{ width: "100%", height: "100%", background: "var(--mantine-color-cineSphereDark-3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Text size="xs" c="dimmed" ta="center" px="xs">{movie.title}</Text>
          </Box>
        )}
      </Box>
      <Text size="sm" fw={600} mt="sm" lineClamp={2}>{movie.title}</Text>
      <Button
        variant="gradient"
        gradient={{ from: "#7c3aed", to: "#ec4899", deg: 135 }}
        size="sm"
        radius="xl"
        fullWidth
        mt="xs"
        loading={loading}
        onClick={onSelect}
      >
        Pick {side === "left" ? "This" : "This"}
      </Button>
    </Box>
  );
}
