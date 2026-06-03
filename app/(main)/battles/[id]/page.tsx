"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Avatar,
  Badge,
  Box,
  Button,
  Center,
  Group,
  Loader,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { ArrowLeft, Swords } from "lucide-react";
import Link from "next/link";
import { useBattleDetail } from "@/lib/queries/battles";
import { MatchupVote } from "@/components/battles/MatchupVote";
import { MatchupResults } from "@/components/battles/MatchupResults";
import type { BattleDetail, BattleMatchupDetail } from "@/lib/types";

export default function BattleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: battleData, isLoading: loading } = useBattleDetail(id);
  const [battle, setBattle] = useState<BattleDetail | null>(null);
  const [currentMatchupIdx, setCurrentMatchupIdx] = useState(0);
  const [votedMatchups, setVotedMatchups] = useState<Set<string>>(new Set());
  const [votingLoading, setVotingLoading] = useState<string | null>(null);

  useEffect(() => {
    const data = battleData as BattleDetail | null;
    if (!data) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setBattle(data);
    const voted = new Set<string>(
      (data.matchups || [])
        .filter((m: BattleMatchupDetail) => m.userVote)
        .map((m: BattleMatchupDetail) => m.id),
    );
    setVotedMatchups(voted);
  }, [battleData]);

  async function handleVote(matchupId: string, chosenMovieId: number) {
    setVotingLoading(matchupId);
    try {
      const res = await fetch(`/api/battles/${id}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ matchupId, chosenMovieId }),
      });

      if (!res.ok) return;

      setVotedMatchups((prev) => new Set(prev).add(matchupId));
      setBattle((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          matchups: prev.matchups.map((m) =>
            m.id === matchupId
              ? {
                  ...m,
                  userVote: chosenMovieId,
                  voteCountA: m.voteCountA + (chosenMovieId === m.movieA.id ? 1 : 0),
                  voteCountB: m.voteCountB + (chosenMovieId === m.movieB.id ? 1 : 0),
                }
              : m,
          ),
        };
      });
    } finally {
      setVotingLoading(null);
    }
  }

  function goToNextMatchup() {
    if (battle && currentMatchupIdx < battle.matchups.length - 1) {
      setCurrentMatchupIdx((i) => i + 1);
    }
  }

  if (loading) {
    return (
      <Center py="xl">
        <Loader />
      </Center>
    );
  }

  if (!battle) {
    return (
      <Center py="xl">
        <Box ta="center">
          <Text c="dimmed" mb="md">Battle not found</Text>
          <Button component={Link} href="/battles" variant="light" radius="xl">
            Back to Battles
          </Button>
        </Box>
      </Center>
    );
  }

  const currentMatchup = battle.matchups[currentMatchupIdx];
  const isCurrentVoted = currentMatchup ? votedMatchups.has(currentMatchup.id) : false;
  const allVoted = battle.matchups.every((m) => votedMatchups.has(m.id));

  return (
    <Box maw={800} mx="auto" py="md" px="md">
      <Group mb="lg">
        <Button
          component={Link}
          href="/battles"
          variant="subtle"
          leftSection={<ArrowLeft size={16} />}
          radius="xl"
        >
          Battles
        </Button>
      </Group>

      <Group gap="sm" mb="md">
        <Swords size={28} style={{ color: "var(--mantine-color-cineSphereViolet-5)" }} />
        <div style={{ flex: 1 }}>
          <Title order={2} style={{ fontFamily: "var(--font-display)" }}>{battle.title}</Title>
          {battle.description && <Text size="sm" c="dimmed">{battle.description}</Text>}
        </div>
        {battle.isExpired ? (
          <Badge size="lg" color="red" variant="filled">Closed</Badge>
        ) : (
          <Badge size="lg" color="green" variant="filled">Active</Badge>
        )}
      </Group>

      <Group gap="xs" mb="xl">
        <Avatar src={battle.creatorAvatarUrl} size={24} radius="xl" color="violet">
          {battle.creatorDisplayName.charAt(0)}
        </Avatar>
        <Text size="sm" c="dimmed">Created by {battle.creatorUsername}</Text>
        <Text size="sm" c="dimmed">·</Text>
        <Text size="sm" c="dimmed">{battle.matchupCount} matchups</Text>
        <Text size="sm" c="dimmed">·</Text>
        <Text size="sm" c="dimmed">{battle.totalVotes} total votes</Text>
      </Group>

      {battle.matchups.length === 0 ? (
        <Text c="dimmed" ta="center" py="xl">No matchups in this battle yet.</Text>
      ) : (
        <>
          <Group justify="center" gap="xs" mb="lg">
            {battle.matchups.map((m, idx) => (
              <Box
                key={m.id}
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: idx === currentMatchupIdx
                    ? "var(--mantine-color-cineSphereViolet-5)"
                    : votedMatchups.has(m.id)
                      ? "var(--mantine-color-green-5)"
                      : "var(--mantine-color-cineSphereDark-3)",
                  cursor: "pointer",
                  transition: "background 0.2s",
                }}
                onClick={() => setCurrentMatchupIdx(idx)}
              />
            ))}
          </Group>

          {!isCurrentVoted && !battle.isExpired ? (
            <MatchupVote
              matchup={currentMatchup}
              onVote={handleVote}
              loading={votingLoading === currentMatchup.id}
            />
          ) : (
            <MatchupResults matchup={currentMatchup} />
          )}

          {isCurrentVoted && currentMatchupIdx < battle.matchups.length - 1 && (
            <Box ta="center" mt="lg">
              <Button
                variant="gradient"
                gradient={{ from: "#7c3aed", to: "#ec4899", deg: 135 }}
                radius="xl"
                size="lg"
                onClick={goToNextMatchup}
              >
                Next Matchup
              </Button>
            </Box>
          )}

          {isCurrentVoted && currentMatchupIdx === battle.matchups.length - 1 && (
            <Box ta="center" mt="lg" p="lg" style={{ background: "var(--mantine-color-cineSphereDark-2)", borderRadius: "var(--mantine-radius-lg)" }}>
              <Text fw={700} size="lg" style={{ fontFamily: "var(--font-display)" }}>
                {allVoted ? "You've voted on all matchups!" : "Last matchup complete!"}
              </Text>
              <Text size="sm" c="dimmed" mt="xs">
                Share this battle with friends to get more votes.
              </Text>
              <Group justify="center" mt="md">
                <Button
                  component={Link}
                  href="/battles"
                  variant="light"
                  radius="xl"
                >
                  More Battles
                </Button>
              </Group>
            </Box>
          )}

          {allVoted && (
            <Stack gap="md" mt="xl">
              <Text fw={600} size="lg">All Matchups</Text>
              {battle.matchups.map((m) => (
                <MatchupResults key={m.id} matchup={m} />
              ))}
            </Stack>
          )}
        </>
      )}
    </Box>
  );
}
