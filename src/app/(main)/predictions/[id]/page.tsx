"use client";

import { use, useState } from "react";
import {
  Box,
  Title,
  Text,
  Image,
  Group,
  Badge,
  Stack,
  Button,
  NumberInput,
  Card,
  SimpleGrid,
  Loader,
  Center,
  Paper,
} from "@mantine/core";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Target, TrendingUp, Star, DollarSign } from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/queries/client";
import { tmdbImage } from "@/lib/tmdb/client";

interface PredictionDetail {
  id: string;
  movieId: number;
  movieTitle: string;
  moviePoster: string | null;
  movieBackdrop: string | null;
  releaseDate: string | null;
  overview: string | null;
  runtime: number | null;
  opensAt: string;
  closesAt: string;
  resultsAt: string | null;
  status: "open" | "closed" | "results";
  actualImdb: number | null;
  actualRt: number | null;
  actualBoxOffice: number | null;
  myPrediction: {
    id: string;
    predictedImdb: number | null;
    predictedRt: number | null;
    predictedBoxOffice: number | null;
    totalScore: number | null;
  } | null;
}

export default function PredictionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const queryClient = useQueryClient();

  const { data: prediction, isLoading } = useQuery({
    queryKey: ["prediction", id],
    queryFn: () => api<{ data: PredictionDetail }>(`/api/predictions/${id}`),
    select: (res) => res.data,
  });

  const [predictedImdb, setPredictedImdb] = useState<number | undefined>();
  const [predictedRt, setPredictedRt] = useState<number | undefined>();
  const [predictedBoxOffice, setPredictedBoxOffice] = useState<
    number | undefined
  >();

  const submitMutation = useMutation({
    mutationFn: () =>
      api(`/api/predictions/${id}`, {
        method: "POST",
        body: JSON.stringify({
          predictedImdb,
          predictedRt,
          predictedBoxOffice,
        }),
        headers: { "Content-Type": "application/json" },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["prediction", id] });
    },
  });

  if (isLoading) {
    return (
      <Center py="xl">
        <Loader />
      </Center>
    );
  }

  if (!prediction) {
    return (
      <Center py="xl">
        <Text c="dimmed">Prediction not found</Text>
      </Center>
    );
  }

  const my = prediction.myPrediction;
  const isOpen = prediction.status === "open";
  const hasResults = prediction.status === "results";

  return (
    <Box maw={800} mx="auto" py="md" px="md">
      <Link
        href="/predictions"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          color: "var(--mantine-color-dimmed)",
          textDecoration: "none",
          fontSize: 14,
          marginBottom: 16,
        }}
      >
        <ArrowLeft size={16} />
        Back to predictions
      </Link>

      <Paper
        radius="lg"
        style={{
          overflow: "hidden",
          border: "1px solid rgba(255,255,255,0.06)",
          background: "rgba(255,255,255,0.02)",
        }}
      >
        {/* Header */}
        <Box
          style={{
            position: "relative",
            height: 200,
            background: prediction.movieBackdrop
              ? `url(${tmdbImage.backdrop(prediction.movieBackdrop, "w780")}) center/cover no-repeat`
              : "linear-gradient(135deg, #1a1a2e, #16213e)",
          }}
        >
          <Box
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(to top, rgba(0,0,0,0.9), rgba(0,0,0,0.3))",
            }}
          />
          <Group
            style={{ position: "absolute", bottom: 16, left: 16, right: 16 }}
            gap="md"
          >
            <Image
              src={
                tmdbImage.poster(prediction.moviePoster, "w185") ??
                "/placeholder-poster.svg"
              }
              alt={prediction.movieTitle}
              w={80}
              radius="md"
              style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.5)" }}
            />
            <Box style={{ flex: 1 }}>
              <Title
                order={2}
                style={{ fontFamily: "var(--font-display)" }}
                c="white"
              >
                {prediction.movieTitle}
              </Title>
              <Group gap={8} mt={4}>
                {prediction.releaseDate && (
                  <Text size="sm" c="dimmed">
                    {prediction.releaseDate}
                  </Text>
                )}
                {prediction.runtime && (
                  <>
                    <Text size="sm" c="dimmed">
                      ·
                    </Text>
                    <Text size="sm" c="dimmed">
                      {prediction.runtime} min
                    </Text>
                  </>
                )}
                <Badge
                  size="sm"
                  color={isOpen ? "green" : hasResults ? "yellow" : "gray"}
                  variant="light"
                >
                  {isOpen ? "Open" : hasResults ? "Results" : "Closed"}
                </Badge>
              </Group>
            </Box>
          </Group>
        </Box>

        {/* Prediction Form or Results */}
        <Box p="md">
          {isOpen && (
            <Stack gap="md">
              <Text size="sm" c="dimmed">
                Predict this movie&apos;s performance before release
              </Text>

              <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
                <Box>
                  <Group gap={6} mb={4}>
                    <Star size={14} color="#f59e0b" />
                    <Text size="sm" fw={500}>
                      IMDb Score
                    </Text>
                  </Group>
                  <NumberInput
                    value={predictedImdb ?? my?.predictedImdb ?? ""}
                    onChange={(val) =>
                      setPredictedImdb(val ? Number(val) : undefined)
                    }
                    min={0}
                    max={10}
                    step={0.1}
                    decimalScale={1}
                    placeholder="0.0 - 10.0"
                    size="sm"
                  />
                </Box>

                <Box>
                  <Group gap={6} mb={4}>
                    <TrendingUp size={14} color="#22c55e" />
                    <Text size="sm" fw={500}>
                      RT Score
                    </Text>
                  </Group>
                  <NumberInput
                    value={predictedRt ?? my?.predictedRt ?? ""}
                    onChange={(val) =>
                      setPredictedRt(val ? Number(val) : undefined)
                    }
                    min={0}
                    max={100}
                    placeholder="0 - 100%"
                    size="sm"
                    suffix="%"
                  />
                </Box>

                <Box>
                  <Group gap={6} mb={4}>
                    <DollarSign size={14} color="#3b82f6" />
                    <Text size="sm" fw={500}>
                      Opening Weekend
                    </Text>
                  </Group>
                  <NumberInput
                    value={
                      predictedBoxOffice ?? my?.predictedBoxOffice ?? ""
                    }
                    onChange={(val) =>
                      setPredictedBoxOffice(
                        val ? Number(val) : undefined,
                      )
                    }
                    min={0}
                    placeholder="$ millions"
                    size="sm"
                    prefix="$"
                    thousandSeparator
                  />
                </Box>
              </SimpleGrid>

              <Button
                onClick={() => submitMutation.mutate()}
                loading={submitMutation.isPending}
                radius="xl"
                variant="gradient"
                gradient={{ from: "#f59e0b", to: "#d97706" }}
                fullWidth
                maw={300}
                mx="auto"
              >
                {my ? "Update Prediction" : "Submit Prediction"}
              </Button>

              {my && (
                <Text ta="center" size="xs" c="dimmed">
                  You can update your prediction until the prediction period
                  closes
                </Text>
              )}
            </Stack>
          )}

          {!isOpen && (
            <Stack gap="md">
              <Text size="sm" fw={500} mb="xs">
                {hasResults ? "Final Results" : "Prediction closed, awaiting results"}
              </Text>

              <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
                <Card padding="md" radius="md" withBorder>
                  <Group gap={6} mb={4}>
                    <Star size={14} color="#f59e0b" />
                    <Text size="sm" fw={500}>
                      IMDb Score
                    </Text>
                  </Group>
                  {hasResults && prediction.actualImdb !== null && (
                    <Text size="lg" fw={700} c="yellow">
                      {prediction.actualImdb.toFixed(1)}
                    </Text>
                  )}
                  {my?.predictedImdb !== null && my?.predictedImdb !== undefined && (
                    <Text size="xs" c="dimmed">
                      You predicted: {my.predictedImdb.toFixed(1)}
                    </Text>
                  )}
                </Card>

                <Card padding="md" radius="md" withBorder>
                  <Group gap={6} mb={4}>
                    <TrendingUp size={14} color="#22c55e" />
                    <Text size="sm" fw={500}>
                      RT Score
                    </Text>
                  </Group>
                  {hasResults && prediction.actualRt !== null && (
                    <Text size="lg" fw={700} c="green">
                      {prediction.actualRt}%
                    </Text>
                  )}
                  {my?.predictedRt !== null && my?.predictedRt !== undefined && (
                    <Text size="xs" c="dimmed">
                      You predicted: {my.predictedRt}%
                    </Text>
                  )}
                </Card>

                <Card padding="md" radius="md" withBorder>
                  <Group gap={6} mb={4}>
                    <DollarSign size={14} color="#3b82f6" />
                    <Text size="sm" fw={500}>
                      Opening Weekend
                    </Text>
                  </Group>
                  {hasResults && prediction.actualBoxOffice !== null && (
                    <Text size="lg" fw={700} c="blue">
                      ${(prediction.actualBoxOffice / 1_000_000).toFixed(1)}M
                    </Text>
                  )}
                  {my?.predictedBoxOffice !== null &&
                    my?.predictedBoxOffice !== undefined && (
                      <Text size="xs" c="dimmed">
                        You predicted: ${(my.predictedBoxOffice / 1_000_000).toFixed(1)}M
                      </Text>
                    )}
                </Card>
              </SimpleGrid>

              {my?.totalScore !== null && my?.totalScore !== undefined && (
                <Paper p="md" radius="md" ta="center" withBorder>
                  <Text size="sm" c="dimmed">
                    Your Accuracy Score
                  </Text>
                  <Text
                    size="xl"
                    fw={700}
                    style={{
                      color:
                        my.totalScore >= 80
                          ? "var(--mantine-color-green-4)"
                          : my.totalScore >= 50
                            ? "var(--mantine-color-yellow-4)"
                            : "var(--mantine-color-red-4)",
                    }}
                  >
                    {my.totalScore.toFixed(1)}%
                  </Text>
                </Paper>
              )}
            </Stack>
          )}
        </Box>
      </Paper>
    </Box>
  );
}
