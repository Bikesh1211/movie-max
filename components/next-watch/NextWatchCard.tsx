"use client";

import { useState } from "react";
import { ActionIcon, Badge, Box, Button, Group, Image, Paper, Text, Tooltip } from "@mantine/core";
import { motion, AnimatePresence } from "framer-motion";
import { Bookmark, Play, Star, X, Sparkles, ChevronRight } from "lucide-react";
import { tmdbImage } from "@/lib/tmdb/client";

interface NextWatchMovie {
  id: number;
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string;
  voteAverage: number;
  overview: string;
  genres: { id: number; name: string }[];
  genreOverlap: number;
  score: number;
  trailerKey: string | null;
}

interface NextWatchCardProps {
  sourceTitle: string;
  recommendations: NextWatchMovie[];
  onDismiss: () => void;
}

export function NextWatchCard({ sourceTitle, recommendations, onDismiss }: NextWatchCardProps) {
  const [adding, setAdding] = useState<Record<number, boolean>>({});
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || recommendations.length === 0) return null;

  const handleAddToWatchlist = async (movieId: number) => {
    setAdding((prev) => ({ ...prev, [movieId]: true }));
    try {
      await fetch("/api/user-movies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movieId, status: "plan_to_watch" }),
      });
    } catch {
      // silent
    }
    setAdding((prev) => ({ ...prev, [movieId]: false }));
  };

  const handleWatchNow = (movieId: number) => {
    window.location.href = `/movies/${movieId}`;
  };

  const handlePlayTrailer = (trailerKey: string | null) => {
    if (trailerKey) {
      window.open(`https://www.youtube.com/watch?v=${trailerKey}`, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.97 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        <Paper
          p="lg"
          radius="lg"
          mb="xl"
          style={{
            background: "linear-gradient(135deg, rgba(124,58,237,0.08) 0%, rgba(236,72,153,0.06) 100%)",
            border: "1px solid rgba(124,58,237,0.2)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <Box
            style={{
              position: "absolute",
              top: -80,
              right: -80,
              width: 200,
              height: 200,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)",
              pointerEvents: "none",
            }}
          />

          <Group justify="space-between" mb="md">
            <Group gap="sm">
              <Box
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: "linear-gradient(135deg, #7c3aed, #ec4899)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Sparkles size={18} color="white" />
              </Box>
              <Text fw={700} size="lg" style={{ fontFamily: "var(--font-display)" }}>
                Because you watched{" "}
                <Text component="span" c="violet.4" inherit>
                  {sourceTitle}
                </Text>
              </Text>
            </Group>
            <Tooltip label="Dismiss">
              <ActionIcon variant="subtle" color="gray" onClick={() => { setDismissed(true); onDismiss(); }}>
                <X size={18} />
              </ActionIcon>
            </Tooltip>
          </Group>

          <Box
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: 16,
            }}
          >
            {recommendations.map((movie, idx) => (
              <motion.div
                key={movie.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 * idx }}
              >
                <Paper
                  p="md"
                  radius="md"
                  style={{
                    background: "var(--mantine-color-cineSphereDark-2)",
                    border: "1px solid var(--mantine-color-cineSphereDark-3)",
                    transition: "border-color 0.2s, box-shadow 0.2s",
                    cursor: "pointer",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "rgba(124,58,237,0.3)";
                    e.currentTarget.style.boxShadow = "0 4px 20px rgba(124,58,237,0.15)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "var(--mantine-color-cineSphereDark-3)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                  onClick={() => handleWatchNow(movie.id)}
                >
                  <Group gap="md" align="flex-start" wrap="nowrap">
                    <Box style={{ flexShrink: 0 }}>
                      <Image
                        src={tmdbImage.poster(movie.posterPath, "w92") ?? "/placeholder-poster.svg"}
                        alt={movie.title}
                        w={70}
                        h={105}
                        radius="md"
                        fit="cover"
                        fallbackSrc="/placeholder-poster.svg"
                        style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.3)" }}
                      />
                    </Box>

                    <Box style={{ flex: 1, minWidth: 0 }}>
                      <Text fw={600} size="sm" lineClamp={1} style={{ fontFamily: "var(--font-display)" }}>
                        {movie.title}
                      </Text>

                      <Group gap={4} mt={2}>
                        <Star size={12} fill="var(--mantine-color-yellow-5)" color="var(--mantine-color-yellow-5)" />
                        <Text size="xs" c="yellow.5" fw={600}>{movie.voteAverage.toFixed(1)}</Text>
                        <Text size="xs" c="dimmed">·</Text>
                        <Text size="xs" c="dimmed">{movie.releaseDate?.slice(0, 4) || "—"}</Text>
                      </Group>

                      {movie.genres && movie.genres.length > 0 && (
                        <Group gap={4} mt={4}>
                          {movie.genres.slice(0, 2).map((g) => (
                            <Badge key={g.id} variant="light" size="sm" radius="xl" color="violet">
                              {g.name}
                            </Badge>
                          ))}
                          {movie.genres.length > 2 && (
                            <Text size="10px" c="dimmed">+{movie.genres.length - 2}</Text>
                          )}
                        </Group>
                      )}

                      <Text size="xs" c="dimmed" lineClamp={2} mt={4} style={{ lineHeight: 1.4 }}>
                        {movie.overview || "No overview available."}
                      </Text>
                    </Box>
                  </Group>

                  <Group gap={4} mt="auto" pt="sm">
                    <Button
                      variant="light"
                      color="violet"
                      size="xs"
                      radius="xl"
                      leftSection={<Bookmark size={12} />}
                      loading={adding[movie.id]}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToWatchlist(movie.id);
                      }}
                      style={{ flex: 1 }}
                    >
                      Watchlist
                    </Button>
                    {movie.trailerKey && (
                      <Tooltip label="Play Trailer">
                        <ActionIcon
                          variant="subtle"
                          color="gray"
                          size="md"
                          radius="xl"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePlayTrailer(movie.trailerKey);
                          }}
                        >
                          <Play size={16} />
                        </ActionIcon>
                      </Tooltip>
                    )}
                    <Tooltip label="View Movie">
                      <ActionIcon
                        variant="subtle"
                        color="violet"
                        size="md"
                        radius="xl"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleWatchNow(movie.id);
                        }}
                      >
                        <ChevronRight size={16} />
                      </ActionIcon>
                    </Tooltip>
                  </Group>
                </Paper>
              </motion.div>
            ))}
          </Box>
        </Paper>
      </motion.div>
    </AnimatePresence>
  );
}
