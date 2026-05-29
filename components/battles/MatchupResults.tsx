"use client";

import { Box, Group, Image, Paper, Text } from "@mantine/core";
import { tmdbImage } from "@/lib/tmdb/client";
import type { BattleMatchupDetail } from "@/lib/types";

interface MatchupResultsProps {
  matchup: BattleMatchupDetail;
}

export function MatchupResults({ matchup }: MatchupResultsProps) {
  const total = matchup.voteCountA + matchup.voteCountB;
  const pctA = total > 0 ? Math.round((matchup.voteCountA / total) * 100) : 50;
  const pctB = total > 0 ? Math.round((matchup.voteCountB / total) * 100) : 50;
  const winnerA = matchup.voteCountA > matchup.voteCountB;
  const winnerB = matchup.voteCountB > matchup.voteCountA;
  const userChoseA = matchup.userVote === matchup.movieA.id;
  const userChoseB = matchup.userVote === matchup.movieB.id;

  return (
    <Paper p="lg" radius="lg" style={{ background: "var(--mantine-color-cineSphereDark-2)" }}>
      <Group justify="center" gap="xl" wrap="nowrap" align="stretch">
        <MovieResult
          movie={matchup.movieA}
          isWinner={winnerA && matchup.voteCountA !== matchup.voteCountB}
          userChose={userChoseA}
        />
        <Box ta="center" style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <Text size="xl" fw={900} c="dimmed" style={{ fontFamily: "var(--font-display)" }}>VS</Text>
          <Text size="xs" c="dimmed" mt="xs">{total} vote{total !== 1 ? "s" : ""}</Text>
        </Box>
        <MovieResult
          movie={matchup.movieB}
          isWinner={winnerB && matchup.voteCountA !== matchup.voteCountB}
          userChose={userChoseB}
        />
      </Group>
      <Box mt="md" style={{ position: "relative", height: 8, borderRadius: 4, overflow: "hidden", background: "var(--mantine-color-cineSphereDark-3)" }}>
        <Box
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            height: "100%",
            width: `${pctA}%`,
            background: "linear-gradient(90deg, #7c3aed, #a855f7)",
            borderRadius: 4,
            transition: "width 0.8s ease",
          }}
        />
        <Box
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            height: "100%",
            width: `${pctB}%`,
            background: "linear-gradient(90deg, #ec4899, #f472b6)",
            borderRadius: 4,
            transition: "width 0.8s ease",
          }}
        />
      </Box>
      <Group justify="space-between" mt={4}>
        <Text size="xs" fw={700}>{pctA}%</Text>
        <Text size="xs" fw={700}>{pctB}%</Text>
      </Group>
    </Paper>
  );
}

interface MovieResultProps {
  movie: { id: number; title: string; posterPath: string | null };
  isWinner: boolean;
  userChose: boolean;
}

function MovieResult({ movie, isWinner, userChose }: MovieResultProps) {
  const posterUrl = tmdbImage.poster(movie.posterPath, "w154");
  return (
    <Box ta="center" style={{ flex: 1, maxWidth: 160 }}>
      <Box
        style={{
          width: "100%",
          aspectRatio: "2/3",
          borderRadius: 12,
          overflow: "hidden",
          opacity: isWinner ? 1 : 0.5,
          outline: userChose ? "3px solid var(--mantine-color-cineSphereViolet-5)" : "none",
          outlineOffset: 2,
        }}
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
      {userChose && <Text size="xs" c="cineSphereViolet" fw={600}>Your pick</Text>}
      {isWinner && <Text size="xs" c="green" fw={600}>Leading</Text>}
    </Box>
  );
}
