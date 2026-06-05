"use client";

import { useSearchParams, useRouter } from "next/navigation";
import {
  Box,
  Title,
  Tabs,
  Card,
  Group,
  Text,
  Image,
  Badge,
  SimpleGrid,
  Stack,
  Button,
  Loader,
  Center,
} from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { Target } from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/queries/client";
import { tmdbImage } from "@/lib/tmdb/client";

interface PredictionSummary {
  id: string;
  movieId: number;
  movieTitle: string;
  moviePoster: string | null;
  releaseDate: string | null;
  opensAt: string;
  closesAt: string;
  resultsAt: string | null;
  status: "open" | "closed" | "results";
  actualImdb: number | null;
  actualRt: number | null;
  actualBoxOffice: number | null;
  userPredictionId: string | null;
  userScore: number | null;
}

const TABS = [
  { label: "Open", value: "open" },
  { label: "Results", value: "results" },
  { label: "Leaderboard", value: "leaderboard" },
];

export default function PredictionsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tab = searchParams.get("tab") || "open";

  const { data: predictions, isLoading } = useQuery({
    queryKey: ["predictions", tab],
    queryFn: () =>
      api<{ data: PredictionSummary[] }>(
        `/api/predictions${tab !== "leaderboard" ? `?status=${tab}` : ""}`,
      ),
    select: (res) => res.data,
    enabled: tab !== "leaderboard",
  });

  if (tab === "leaderboard") {
    router.replace("/predictions/leaderboard");
    return null;
  }

  return (
    <Box maw={900} mx="auto" py="md" px="md">
      <Group gap="sm" mb="lg">
        <Box
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: "linear-gradient(135deg, #f59e0b, #d97706)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Target size={18} color="white" />
        </Box>
        <Title order={2} style={{ fontFamily: "var(--font-display)" }}>
          Predictions
        </Title>
      </Group>

      <Tabs
        value={tab}
        onChange={(val) => router.replace(`/predictions?tab=${val}`)}
        mb="xl"
      >
        <Tabs.List>
          {TABS.map((t) => (
            <Tabs.Tab key={t.value} value={t.value}>
              {t.label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs>

      {isLoading && (
        <Center py="xl">
          <Loader />
        </Center>
      )}

      {!isLoading && predictions && predictions.length === 0 && (
        <Center py="xl">
          <Stack align="center" gap="xs">
            <Text c="dimmed">
              {tab === "open"
                ? "No movies open for predictions right now"
                : "No results yet"}
            </Text>
            {tab === "open" && (
              <Text size="sm" c="dimmed">
                Check back when new upcoming movies are announced
              </Text>
            )}
          </Stack>
        </Center>
      )}

      {!isLoading && predictions && predictions.length > 0 && (
        <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="md">
          {predictions.map((p) => (
            <Card
              key={p.id}
              component={Link}
              href={`/predictions/${p.id}`}
              padding={0}
              radius="lg"
              style={{
                overflow: "hidden",
                textDecoration: "none",
                border:
                  p.status === "results"
                    ? "1px solid rgba(251, 191, 36, 0.3)"
                    : "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <Card.Section>
                <Image
                  src={
                    tmdbImage.poster(p.moviePoster, "w342") ??
                    "/placeholder-poster.svg"
                  }
                  alt={p.movieTitle}
                  height={260}
                  fit="cover"
                />
              </Card.Section>
              <Box p="sm">
                <Text fw={600} size="sm" lineClamp={1} c="white" mb={4}>
                  {p.movieTitle}
                </Text>
                <Group gap={4} mb="xs">
                  {p.releaseDate && (
                    <Text size="xs" c="dimmed">
                      {p.releaseDate.slice(0, 4)}
                    </Text>
                  )}
                  <Badge
                    size="xs"
                    color={
                      p.status === "open"
                        ? "green"
                        : p.status === "results"
                          ? "yellow"
                          : "gray"
                    }
                    variant="light"
                  >
                    {p.status === "open"
                      ? "Open"
                      : p.status === "results"
                        ? "Results"
                        : "Closed"}
                  </Badge>
                </Group>
                {p.userPredictionId && (
                  <Text size="xs" c="cyan.4">
                    {p.userScore !== null
                      ? `Score: ${p.userScore.toFixed(1)}`
                      : "Prediction submitted"}
                  </Text>
                )}
              </Box>
            </Card>
          ))}
        </SimpleGrid>
      )}
    </Box>
  );
}
