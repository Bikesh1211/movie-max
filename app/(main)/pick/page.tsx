"use client";

import { useCallback, useState } from "react";
import {
  Badge,
  Box,
  Button,
  Group,
  Image,
  Paper,
  Text,
  Title,
  CopyButton,
  Tooltip,
  ActionIcon,
} from "@mantine/core";
import {
  Check,
  ChevronRight,
  RefreshCw,
  Share2,
  Shuffle,
  Sparkles,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";

import { tmdbImage } from "@/lib/tmdb/client";

const MOODS = [
  {
    emoji: "🎭",
    label: "Surprise Me",
    genre: null,
  },
  {
    emoji: "😂",
    label: "Feel-Good",
    genre: "35,10751,10402",
  },
  {
    emoji: "😨",
    label: "Scary",
    genre: "27,9648,53",
  },
  {
    emoji: "😢",
    label: "Emotional",
    genre: "18,10749",
  },
  {
    emoji: "🤯",
    label: "Epic",
    genre: "12,14,878,10752",
  },
  {
    emoji: "🧠",
    label: "Thoughtful",
    genre: "99,36",
  },
];

const TYPE_OPTIONS = [
  { label: "Both", value: "any" },
  { label: "Movie", value: "movie" },
  { label: "TV Show", value: "tv" },
];

const GENRES = [
  { id: 28, label: "Action" },
  { id: 12, label: "Adventure" },
  { id: 16, label: "Animation" },
  { id: 35, label: "Comedy" },
  { id: 80, label: "Crime" },
  { id: 99, label: "Documentary" },
  { id: 18, label: "Drama" },
  { id: 10751, label: "Family" },
  { id: 14, label: "Fantasy" },
  { id: 27, label: "Horror" },
  { id: 10402, label: "Music" },
  { id: 9648, label: "Mystery" },
  { id: 10749, label: "Romance" },
  { id: 878, label: "Sci-Fi" },
  { id: 53, label: "Thriller" },
  { id: 10752, label: "War" },
];

interface Recommendation {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  vote_average: number;
  year: string;
  genre_ids: number[];
  type: "movie" | "tv";
}

const genreLabels: Record<number, string> = Object.fromEntries(
  GENRES.map((g) => [g.id, g.label])
);

const shareUrl = (pick: Recommendation) =>
  `${window.location.origin}/${pick.type === "tv" ? "tv" : "movies"}/${pick.id}`;

function AnimatedGradient() {
  return (
    <Box
      style={{
        position: "fixed",
        inset: 0,
        zIndex: -1,
        background:
          "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(124,58,237,0.15) 0%, transparent 70%), radial-gradient(ellipse 60% 40% at 80% 100%, rgba(236,72,153,0.1) 0%, transparent 70%)",
      }}
    />
  );
}

export default function PickPage() {
  const [mood, setMood] = useState<string | null>(null);
  const [type, setType] = useState("any");
  const [genre, setGenre] = useState<number | null>(null);
  const [result, setResult] = useState<Recommendation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [shareLabel, setShareLabel] = useState("Share");

  const pick = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const params = new URLSearchParams({ type });
      const activeGenre = genre ? String(genre) : mood;
      if (activeGenre) params.set("genre", activeGenre);
      const res = await fetch(`/api/recommendations/random?${params}`);
      const json = await res.json();
      if (json.data) {
        setResult(json.data);
      } else {
        setError(true);
      }
    } catch {
      setError(true);
    }
    setLoading(false);
  }, [type, genre, mood]);

  const handleMoodSelect = (moodGenre: string | null) => {
    setMood(moodGenre);
    setGenre(null);
  };

  return (
    <>
      <AnimatedGradient />
      <Box maw={960} mx="auto" py={{ base: "md", md: "xl" }} px="md">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Box ta="center" mb="lg">
            <Text size="xs" fw={700} c="violet.4" style={{ letterSpacing: 2, textTransform: "uppercase" }} mb={4}>
              Need a Recommendation?
            </Text>
            <Title
              order={1}
              size="48"
              style={{
                fontFamily: "var(--font-display)",
                lineHeight: 1.1,
                fontSize: "clamp(28px, 5vw, 48px)",
                background: "linear-gradient(135deg, #a78bfa, #f472b6)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              What Should I Watch?
            </Title>
            <Text c="dimmed" size="md" mt="sm" maw={480} mx="auto">
              Tell us your mood and we&apos;ll find the perfect pick
            </Text>
          </Box>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          <Paper
            p="xl"
            radius="xl"
            mb="xl"
            style={{
              background: "rgba(255,255,255,0.035)",
              border: "1px solid rgba(255,255,255,0.06)",
              backdropFilter: "blur(12px)",
            }}
          >
            <Box mb="lg">
              <Text size="sm" fw={600} mb="sm" c="gray.4">
                How are you feeling?
              </Text>
              <Group gap={8} wrap="wrap">
                {MOODS.map((m) => (
                  <Box
                    key={m.label}
                    component="button"
                    onClick={() => handleMoodSelect(m.genre)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "10px 18px",
                      borderRadius: 999,
                      border: "none",
                      cursor: "pointer",
                      fontSize: 13,
                      fontWeight: 600,
                      background:
                        mood === m.genre
                          ? "linear-gradient(135deg, #7c3aed, #ec4899)"
                          : "rgba(255,255,255,0.06)",
                      color: mood === m.genre ? "#fff" : "rgba(255,255,255,0.6)",
                      transition: "all 0.2s ease",
                      flex: "1 0 auto",
                    }}
                  >
                    <Text style={{ fontSize: 18 }}>{m.emoji}</Text>
                    {m.label}
                  </Box>
                ))}
              </Group>
            </Box>

            <Box mb="lg">
              <Text size="sm" fw={600} mb="sm" c="gray.4">
                Type
              </Text>
              <Group gap={6}>
                {TYPE_OPTIONS.map((opt) => (
                  <Box
                    key={opt.value}
                    component="button"
                    onClick={() => setType(opt.value)}
                    style={{
                      padding: "8px 20px",
                      borderRadius: 999,
                      border: "none",
                      cursor: "pointer",
                      fontSize: 13,
                      fontWeight: 600,
                      flex: 1,
                      background:
                        type === opt.value
                          ? "linear-gradient(135deg, #7c3aed, #ec4899)"
                          : "rgba(255,255,255,0.06)",
                      color: type === opt.value ? "#fff" : "rgba(255,255,255,0.55)",
                      transition: "all 0.2s ease",
                    }}
                  >
                    {opt.label}
                  </Box>
                ))}
              </Group>
            </Box>

            <Box mb="lg">
              <Text size="sm" fw={600} mb="sm" c="gray.4">
                Genre {mood && <Text component="span" size="xs" c="dimmed">(mood overrides genre)</Text>}
              </Text>
              <Box style={{ overflowX: "auto", scrollbarWidth: "none" }}>
                <Group gap={6} wrap="nowrap">
                  <Badge
                    onClick={() => setGenre(null)}
                    style={{
                      cursor: "pointer",
                      background:
                        genre === null
                          ? "linear-gradient(135deg, #7c3aed, #ec4899)"
                          : "rgba(255,255,255,0.08)",
                      color: "#fff",
                      border: "none",
                      textTransform: "none",
                      opacity: mood ? 0.4 : 1,
                      pointerEvents: mood ? "none" : "auto",
                    }}
                    size="lg"
                  >
                    All Genres
                  </Badge>
                  {GENRES.map((g) => (
                    <Badge
                      key={g.id}
                      onClick={() => setGenre(g.id === genre ? null : g.id)}
                      style={{
                        cursor: mood ? "not-allowed" : "pointer",
                        background:
                          g.id === genre
                            ? "linear-gradient(135deg, #7c3aed, #ec4899)"
                            : "rgba(255,255,255,0.08)",
                        color: "#fff",
                        border: "none",
                        textTransform: "none",
                        opacity: mood ? 0.4 : 1,
                      }}
                      size="lg"
                    >
                      {g.label}
                    </Badge>
                  ))}
                </Group>
              </Box>
            </Box>

            <motion.div
              animate={
                !result && !loading
                  ? {
                      boxShadow: [
                        "0 0 0 0 rgba(124,58,237,0.4)",
                        "0 0 0 12px rgba(124,58,237,0)",
                        "0 0 0 0 rgba(124,58,237,0)",
                      ],
                    }
                  : {}
              }
              transition={
                !result && !loading
                  ? { duration: 2, repeat: Infinity, ease: "easeInOut" }
                  : {}
              }
              style={{ borderRadius: 999 }}
            >
              <Button
                size="xl"
                radius="xl"
                onClick={pick}
                loading={loading}
                leftSection={result ? <RefreshCw size={22} /> : <Sparkles size={22} />}
                fullWidth
                styles={{
                  root: {
                    background: "linear-gradient(135deg, #7c3aed, #ec4899)",
                    border: "none",
                    height: 60,
                    fontSize: 18,
                    fontWeight: 700,
                    boxShadow: "0 8px 32px rgba(124,58,237,0.35)",
                  },
                }}
              >
                {loading ? "Finding..." : result ? "Shuffle Again" : "Pick for Me"}
              </Button>
            </motion.div>
          </Paper>
        </motion.div>

        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <Text ta="center" c="dimmed" mt="md">
                Couldn&apos;t find anything. Try changing filters.
              </Text>
            </motion.div>
          )}

          {result && !loading && (
            <motion.div
              key={`result-${result.id}`}
              initial={{ opacity: 0, scale: 0.92, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ type: "spring", duration: 0.6, bounce: 0.25 }}
            >
              <Paper
                radius="xl"
                style={{
                  overflow: "hidden",
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.06)",
                  position: "relative",
                }}
              >
                {result.backdrop_path && (
                  <Box
                    style={{
                      position: "absolute",
                      inset: 0,
                      zIndex: 0,
                    }}
                  >
                    <Image
                      src={tmdbImage.backdrop(result.backdrop_path, "w1280") ?? ""}
                      alt=""
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                    <Box
                      style={{
                        position: "absolute",
                        inset: 0,
                        background:
                          "linear-gradient(to bottom, rgba(10,10,15,0.6), rgba(10,10,15,0.92))",
                      }}
                    />
                  </Box>
                )}

                <Box
                  style={{
                    position: "relative",
                    zIndex: 1,
                    display: "flex",
                    flexDirection: "column" as const,
                    gap: 20,
                    padding: 24,
                  }}
                >
                  <Group gap={16} align="flex-end" wrap="nowrap">
                    {result.poster_path && (
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2, duration: 0.4 }}
                        style={{ flexShrink: 0 }}
                      >
                        <Image
                          src={tmdbImage.poster(result.poster_path, "w342") ?? ""}
                          alt={result.title}
                          fit="cover"
                          radius="md"
                          style={{
                            width: 110,
                            height: 165,
                            boxShadow: "0 8px 30px rgba(0,0,0,0.5)",
                          }}
                        />
                      </motion.div>
                    )}

                    <Box style={{ flex: 1, minWidth: 0 }}>
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25, duration: 0.4 }}
                      >
                        <Group gap={8} mb={6}>
                          <Badge
                            size="sm"
                            variant="gradient"
                            gradient={
                              result.type === "movie"
                                ? { from: "#7c3aed", to: "#a855f7", deg: 135 }
                                : { from: "#ec4899", to: "#f472b6", deg: 135 }
                            }
                          >
                            {result.type === "movie" ? "Movie" : "TV Show"}
                          </Badge>
                          {result.year && (
                            <Text size="sm" c="dimmed">
                              {result.year}
                            </Text>
                          )}
                          <Badge size="sm" color="yellow" variant="filled">
                            {result.vote_average.toFixed(1)}
                          </Badge>
                        </Group>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 0.4 }}
                      >
                        <Title
                          order={2}
                          size={26}
                          style={{ fontFamily: "var(--font-display)" }}
                          mb={6}
                        >
                          {result.title}
                        </Title>
                      </motion.div>

                      {result.overview && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.35, duration: 0.4 }}
                        >
                          <Text size="sm" c="dimmed" lineClamp={3}>
                            {result.overview}
                          </Text>
                        </motion.div>
                      )}
                    </Box>
                  </Group>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.4 }}
                  >
                    <Group gap={6} wrap="wrap">
                      {result.genre_ids.map((id) => {
                        const name = genreLabels[id];
                        return name ? (
                          <Badge
                            key={id}
                            size="sm"
                            radius="xl"
                            style={{
                              background: "rgba(255,255,255,0.1)",
                              color: "#e2e8f0",
                              border: "1px solid rgba(255,255,255,0.12)",
                              fontWeight: 500,
                            }}
                          >
                            {name}
                          </Badge>
                        ) : null;
                      })}
                    </Group>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45, duration: 0.4 }}
                  >
                    <Group gap="sm" wrap="wrap">
                      <Button
                        component={Link}
                        href={`/${result.type === "tv" ? "tv" : "movies"}/${result.id}`}
                        variant="light"
                        color="gray"
                        radius="xl"
                        rightSection={<ChevronRight size={16} />}
                        style={{ flex: 1 }}
                      >
                        View Details
                      </Button>

                      <CopyButton value={shareUrl(result)} timeout={2000}>
                        {({ copied, copy }) => (
                          <Tooltip
                            label={copied ? "Copied!" : "Share"}
                            withArrow
                          >
                            <ActionIcon
                              variant="light"
                              color="gray"
                              size="lg"
                              radius="xl"
                              onClick={copy}
                              style={{ width: 42, height: 42 }}
                            >
                              {copied ? <Check size={18} /> : <Share2 size={18} />}
                            </ActionIcon>
                          </Tooltip>
                        )}
                      </CopyButton>

                      <Tooltip label="Shuffle" withArrow>
                        <ActionIcon
                          variant="light"
                          color="gray"
                          size="lg"
                          radius="xl"
                          onClick={pick}
                          loading={loading}
                          style={{ width: 42, height: 42 }}
                        >
                          <Shuffle size={18} />
                        </ActionIcon>
                      </Tooltip>
                    </Group>
                  </motion.div>
                </Box>
              </Paper>
            </motion.div>
          )}

          {!result && !loading && !error && (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Box ta="center" py="xl">
                <motion.div
                  animate={{ rotate: [0, 10, 0, -10, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Shuffle size={72} style={{ opacity: 0.12 }} />
                </motion.div>
                <Text c="dimmed" mt="md" size="sm">
                  Pick a mood and hit the button
                </Text>
              </Box>
            </motion.div>
          )}
        </AnimatePresence>
      </Box>
    </>
  );
}
