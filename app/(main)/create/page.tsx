"use client";

import { useState } from "react";
import {
  ActionIcon,
  Box,
  Button,
  Group,
  Loader,
  Modal,
  Paper,
  Stack,
  Text,
  TextInput,
  Textarea,
  Title,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { CreateBattleModal } from "@/components/battles/CreateBattleModal";
import { useXp } from "@/components/xp/XpProvider";
import {
  Clapperboard,
  Film,
  Image,
  MessageCircle,
  Search,
  Star,
  Swords,
} from "lucide-react";

const CREATE_OPTIONS = [
  { label: "Write a Review", icon: Film, description: "Share your thoughts on a movie", color: "cineSphereViolet" },
  { label: "Upload a Trailer", icon: Clapperboard, description: "Share a movie trailer", color: "pink" },
  { label: "Create a Post", icon: Image, description: "Share your movie-related thoughts", color: "blue" },
  { label: "Start a Discussion", icon: MessageCircle, description: "Get a conversation going", color: "green" },
  { label: "Create a Battle", icon: Swords, description: "Pit movies against each other", color: "violet" },
];

interface MovieSearchResult {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
}

export default function CreatePage() {
  const { triggerXpGain } = useXp();
  const [showReview, { open: openReview, close: closeReview }] = useDisclosure(false);
  const [showBattle, { open: openBattle, close: closeBattle }] = useDisclosure(false);
  const [reviewText, setReviewText] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<MovieSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [trendingMovies, setTrendingMovies] = useState<MovieSearchResult[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<MovieSearchResult | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function openReviewModal() {
    setSearchQuery("");
    setSearchResults([]);
    setTrendingMovies([]);
    fetch("/api/movies?category=trending")
      .then((r) => r.json())
      .then((json) => setTrendingMovies((json.data || []).slice(0, 6)))
      .catch(() => {});
    openReview();
  }

  function handleSearch(query: string) {
    setSearchQuery(query);
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    fetch(`/api/movies?query=${encodeURIComponent(query)}`)
      .then((r) => r.json())
      .then((json) => {
        setSearchResults((json.data || []).slice(0, 6));
        setSearching(false);
      })
      .catch(() => setSearching(false));
  }

  async function handlePublish() {
    if (!selectedMovie || !reviewText.trim() || !rating) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          movieId: selectedMovie.id,
          content: reviewText.trim(),
          rating,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.xp) triggerXpGain(json.xp);
        setReviewText("");
        setRating(0);
        setSelectedMovie(null);
        setSearchQuery("");
        setSearchResults([]);
        closeReview();
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handleClose() {
    setReviewText("");
    setRating(0);
    setSelectedMovie(null);
    setSearchQuery("");
    setSearchResults([]);
    closeReview();
  }

  return (
    <Box maw={640} mx="auto" py="md" px="md">
      <Title order={2} mb="lg" style={{ fontFamily: "var(--font-display)" }}>
        Create
      </Title>

      <Stack gap="md">
        {CREATE_OPTIONS.map((option) => (
          <Paper
            key={option.label}
            p="lg"
            radius="lg"
            withBorder
            style={{ cursor: "pointer" }}
            onClick={
              option.label === "Write a Review"
                ? openReviewModal
                : option.label === "Create a Battle"
                  ? openBattle
                  : undefined
            }
          >
            <Group gap="md">
              <Box
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: "var(--mantine-radius-lg)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: `var(--mantine-color-${option.color}-light)`,
                  color: `var(--mantine-color-${option.color}-5)`,
                }}
              >
                <option.icon size={24} />
              </Box>
              <div style={{ flex: 1 }}>
                <Text fw={600}>{option.label}</Text>
                <Text size="sm" c="dimmed">
                  {option.description}
                </Text>
              </div>
            </Group>
          </Paper>
        ))}
      </Stack>

      <Modal
        opened={showReview}
        onClose={handleClose}
        title="Write a Review"
        size="lg"
        radius="lg"
        centered
      >
        <Stack gap="md">
          {!selectedMovie ? (
            <>
              <TextInput
                placeholder="Search for a movie..."
                leftSection={<Search size={16} />}
                value={searchQuery}
                onChange={(e) => handleSearch(e.currentTarget.value)}
                autoFocus
              />
              {!searchQuery && trendingMovies.length > 0 && (
                <>
                  <Text size="xs" c="dimmed" tt="uppercase" fw={600}>Trending</Text>
                  {trendingMovies.map((m) => (
                    <Paper
                      key={m.id}
                      p="sm"
                      radius="md"
                      withBorder
                      style={{ cursor: "pointer" }}
                      onClick={() => {
                        setSelectedMovie(m);
                        setTrendingMovies([]);
                        setSearchQuery("");
                      }}
                    >
                      <Group gap="sm">
                        {m.poster_path ? (
                          <img src={`https://image.tmdb.org/t/p/w92${m.poster_path}`} alt={m.title} style={{ width: 40, height: 60, borderRadius: 6, objectFit: "cover" }} />
                        ) : (
                          <Box style={{ width: 40, height: 60, borderRadius: 6, background: "var(--mantine-color-cineSphereDark-3)" }} />
                        )}
                        <div>
                          <Text fw={500} size="sm">{m.title}</Text>
                          <Text size="xs" c="dimmed">{m.release_date?.slice(0, 4)}</Text>
                        </div>
                      </Group>
                    </Paper>
                  ))}
                </>
              )}
              {searching && <Loader size="sm" mx="auto" />}
              {searchResults.map((m) => (
                <Paper
                  key={m.id}
                  p="sm"
                  radius="md"
                  withBorder
                  style={{ cursor: "pointer" }}
                  onClick={() => {
                    setSelectedMovie(m);
                    setSearchResults([]);
                    setSearchQuery("");
                  }}
                >
                  <Group gap="sm">
                    {m.poster_path ? (
                      <img
                        src={`https://image.tmdb.org/t/p/w92${m.poster_path}`}
                        alt={m.title}
                        style={{ width: 40, height: 60, borderRadius: 6, objectFit: "cover" }}
                      />
                    ) : (
                      <Box style={{ width: 40, height: 60, borderRadius: 6, background: "var(--mantine-color-cineSphereDark-3)" }} />
                    )}
                    <div>
                      <Text fw={500} size="sm">{m.title}</Text>
                      <Text size="xs" c="dimmed">{m.release_date?.slice(0, 4)}</Text>
                    </div>
                  </Group>
                </Paper>
              ))}
              {searchQuery.length >= 2 && !searching && !searchResults.length && (
                <Text size="sm" c="dimmed" ta="center">No movies found</Text>
              )}
            </>
          ) : (
            <>
              <Paper p="sm" radius="md" style={{ background: "var(--mantine-color-cineSphereDark-2)" }}>
                <Group gap="sm">
                  {selectedMovie.poster_path && (
                    <img
                      src={`https://image.tmdb.org/t/p/w92${selectedMovie.poster_path}`}
                      alt={selectedMovie.title}
                      style={{ width: 40, height: 60, borderRadius: 6, objectFit: "cover" }}
                    />
                  )}
                  <div style={{ flex: 1 }}>
                    <Text fw={600} size="sm">{selectedMovie.title}</Text>
                    <Text size="xs" c="dimmed">{selectedMovie.release_date?.slice(0, 4)}</Text>
                  </div>
                  <Button variant="subtle" size="xs" onClick={() => setSelectedMovie(null)}>
                    Change
                  </Button>
                </Group>
              </Paper>

              <Group gap={4} justify="center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <ActionIcon
                    key={star}
                    variant="subtle"
                    size="xl"
                    color="yellow"
                    style={{ cursor: "pointer" }}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star === rating ? 0 : star)}
                  >
                    <Star
                      size={28}
                      fill={star <= (hoverRating || rating) ? "var(--mantine-color-yellow-5)" : "none"}
                      color="var(--mantine-color-yellow-5)"
                    />
                  </ActionIcon>
                ))}
              </Group>
              {rating > 0 && (
                <Text ta="center" size="sm" c="dimmed">
                  {["", "Awful", "Bad", "Okay", "Good", "Great"][rating]}
                </Text>
              )}

              <Textarea
                placeholder="Write your review..."
                minRows={6}
                autosize
                value={reviewText}
                onChange={(e) => setReviewText(e.currentTarget.value)}
              />

              <Group justify="flex-end">
                <Button
                  variant="gradient"
                  gradient={{ from: "#7c3aed", to: "#ec4899", deg: 135 }}
                  radius="xl"
                  loading={submitting}
                  disabled={!reviewText.trim() || !rating}
                  onClick={handlePublish}
                >
                  Publish
                </Button>
              </Group>
            </>
          )}
        </Stack>
      </Modal>

      <CreateBattleModal opened={showBattle} onClose={closeBattle} />
    </Box>
  );
}
