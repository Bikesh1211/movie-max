"use client";

import { useState } from "react";
import {
  Box,
  Button,
  Group,
  Image,
  Loader,
  Modal,
  Paper,
  Stack,
  Text,
  TextInput,
  Textarea,
  UnstyledButton,
  Chip,
} from "@mantine/core";
import { Search, Star, Calendar, Check } from "lucide-react";
import { tmdbImage } from "@/lib/tmdb/client";
import type { TMDBMovieListItem } from "@/lib/tmdb/types";

interface AddMovieModalProps {
  opened: boolean;
  onClose: () => void;
  onAdded: () => void;
}

type DatePreset = "today" | "yesterday" | "this_week" | "last_week" | "this_month" | "custom";

function presetToDate(preset: DatePreset): Date {
  const now = new Date();
  switch (preset) {
    case "today":
      return now;
    case "yesterday": {
      const d = new Date(now);
      d.setDate(d.getDate() - 1);
      return d;
    }
    case "this_week": {
      const day = now.getDay();
      const diff = day === 0 ? 6 : day - 1;
      const monday = new Date(now);
      monday.setDate(now.getDate() - diff);
      const offset = Math.floor(Math.random() * (now.getDate() - monday.getDate() + 1));
      const d = new Date(monday);
      d.setDate(d.getDate() + offset);
      return d;
    }
    case "last_week": {
      const day = now.getDay();
      const diff = day === 0 ? 6 : day - 1;
      const lastMonday = new Date(now);
      lastMonday.setDate(now.getDate() - diff - 7);
      const d = new Date(lastMonday);
      d.setDate(d.getDate() + Math.floor(Math.random() * 7));
      return d;
    }
    case "this_month":
      return now;
    default:
      return now;
  }
}

function presetLabel(preset: DatePreset): string {
  switch (preset) {
    case "today": return "Today";
    case "yesterday": return "Yesterday";
    case "this_week": return "This Week";
    case "last_week": return "Last Week";
    case "this_month": return "This Month";
    case "custom": return "Custom date";
  }
}

const datePresets: DatePreset[] = ["today", "yesterday", "this_week", "last_week", "this_month"];

export function AddMovieModal({ opened, onClose, onAdded }: AddMovieModalProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<TMDBMovieListItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<TMDBMovieListItem | null>(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [datePreset, setDatePreset] = useState<DatePreset>("today");
  const [customDate, setCustomDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleSearch(val: string) {
    setQuery(val);
    if (val.length < 2) {
      setResults([]);
      return;
    }
    setSearching(true);
    fetch(`/api/movies?query=${encodeURIComponent(val)}`)
      .then((r) => r.json())
      .then((json) => {
        setResults((json.data || []).slice(0, 6));
        setSearching(false);
      })
      .catch(() => setSearching(false));
  }

  function getEffectiveDate(): string {
    if (datePreset === "custom") return customDate;
    return presetToDate(datePreset).toISOString().slice(0, 10);
  }

  function reset() {
    setQuery("");
    setResults([]);
    setSelected(null);
    setRating(0);
    setHoverRating(0);
    setDatePreset("today");
    setCustomDate(new Date().toISOString().slice(0, 10));
    setNote("");
  }

  function handleClose() {
    reset();
    onClose();
  }

  async function handleSubmit() {
    if (!selected) return;
    setSubmitting(true);
    try {
      await fetch("/api/user-movies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          movieId: selected.id,
          status: "watched",
          rating: rating || null,
          watchedAt: getEffectiveDate(),
          review: note || null,
        }),
      });
      reset();
      onAdded();
      onClose();
    } catch {
      // ignore
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={
        <Text fw={700} size="lg" c="white">
          Add to Diary
        </Text>
      }
      size="lg"
      styles={{
        header: { background: "var(--mantine-color-cineSphereDark-2)" },
        body: { background: "var(--mantine-color-cineSphereDark-2)" },
        content: { background: "var(--mantine-color-cineSphereDark-2)" },
      }}
    >
      <Stack gap="md">
        {/* Step 1: Search */}
        {!selected && (
          <>
            <TextInput
              placeholder="Search movies..."
              value={query}
              onChange={(e) => handleSearch(e.currentTarget.value)}
              leftSection={<Search size={16} />}
              radius="xl"
              size="md"
              autoFocus
              styles={{
                input: {
                  background: "var(--mantine-color-cineSphereDark-1)",
                  border: "1px solid var(--mantine-color-default-border)",
                  color: "white",
                },
              }}
            />
            {searching && <Loader size="sm" mx="auto" />}
            {results.length > 0 && (
              <Stack gap="xs">
                {results.map((movie) => (
                  <UnstyledButton key={movie.id} onClick={() => setSelected(movie)}>
                    <Paper
                      p="sm"
                      radius="lg"
                      style={{
                        background: "var(--mantine-color-cineSphereDark-1)",
                        border: "1px solid var(--mantine-color-default-border)",
                        cursor: "pointer",
                      }}
                    >
                      <Group gap="sm" wrap="nowrap">
                        <Image
                          src={tmdbImage.poster(movie.poster_path, "w92") ?? ""}
                          alt={movie.title}
                          w={40}
                          h={60}
                          fit="cover"
                          radius="sm"
                          fallbackSrc="/placeholder-poster.svg"
                        />
                        <Box style={{ minWidth: 0 }}>
                          <Text size="sm" fw={600} c="white" truncate>
                            {movie.title}
                          </Text>
                          <Text size="xs" c="gray.5">
                            {movie.release_date?.slice(0, 4) ?? "—"}
                          </Text>
                        </Box>
                      </Group>
                    </Paper>
                  </UnstyledButton>
                ))}
              </Stack>
            )}
            {query.length >= 2 && !searching && results.length === 0 && (
              <Text size="sm" c="dimmed" ta="center">
                No movies found
              </Text>
            )}
          </>
        )}

        {/* Step 2: Details */}
        {selected && (
          <>
            <Paper
              p="sm"
              radius="lg"
              style={{
                background: "var(--mantine-color-cineSphereDark-1)",
                border: "1px solid var(--mantine-color-default-border)",
              }}
            >
              <Group gap="md" wrap="nowrap">
                <Image
                  src={tmdbImage.poster(selected.poster_path, "w92") ?? ""}
                  alt={selected.title}
                  w={60}
                  h={90}
                  fit="cover"
                  radius="sm"
                  fallbackSrc="/placeholder-poster.svg"
                />
                <Box style={{ flex: 1, minWidth: 0 }}>
                  <Text size="sm" fw={700} c="white">
                    {selected.title}
                  </Text>
                  <Text size="xs" c="gray.5">
                    {selected.release_date?.slice(0, 4) ?? "—"}
                  </Text>
                  <Button
                    size="xs"
                    variant="subtle"
                    c="gray.5"
                    p={0}
                    mt={4}
                    onClick={() => setSelected(null)}
                  >
                    Change movie
                  </Button>
                </Box>
              </Group>
            </Paper>

            {/* Rating */}
            <Box>
              <Text size="xs" fw={600} c="gray.5" mb={4}>
                Your rating
              </Text>
              <Group gap={4}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <UnstyledButton
                    key={star}
                    onClick={() => setRating(star === rating ? 0 : star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                  >
                    <Star
                      size={28}
                      fill={
                        star <= (hoverRating || rating)
                          ? "var(--mantine-color-yellow-6)"
                          : "none"
                      }
                      color={
                        star <= (hoverRating || rating)
                          ? "var(--mantine-color-yellow-6)"
                          : "var(--mantine-color-gray-6)"
                      }
                      style={{ cursor: "pointer", transition: "color 0.15s" }}
                    />
                  </UnstyledButton>
                ))}
              </Group>
            </Box>

            {/* When did you watch it? */}
            <Box>
              <Text size="xs" fw={600} c="gray.5" mb={4}>
                When did you watch it?
              </Text>
              <Group gap={6} mb={datePreset === "custom" ? "sm" : undefined}>
                {datePresets.map((preset) => (
                  <Chip
                    key={preset}
                    checked={datePreset === preset}
                    onChange={() => setDatePreset(preset)}
                    size="sm"
                    radius="xl"
                    variant="outline"
                    color={datePreset === preset ? "violet" : "gray"}
                  >
                    {presetLabel(preset)}
                  </Chip>
                ))}
                <Chip
                  checked={datePreset === "custom"}
                  onChange={() => setDatePreset("custom")}
                  size="sm"
                  radius="xl"
                  variant="outline"
                  color={datePreset === "custom" ? "violet" : "gray"}
                >
                  Pick date
                </Chip>
              </Group>
              {datePreset === "custom" && (
                <TextInput
                  type="date"
                  value={customDate}
                  onChange={(e) => setCustomDate(e.currentTarget.value)}
                  leftSection={<Calendar size={14} />}
                  radius="md"
                  size="sm"
                  styles={{
                    input: {
                      background: "var(--mantine-color-cineSphereDark-1)",
                      border: "1px solid var(--mantine-color-default-border)",
                      color: "white",
                    },
                  }}
                />
              )}
            </Box>

            {/* Personal note */}
            <Box>
              <Text size="xs" fw={600} c="gray.5" mb={4}>
                Personal note
              </Text>
              <Textarea
                placeholder="What did you think of this movie?"
                value={note}
                onChange={(e) => setNote(e.currentTarget.value)}
                minRows={3}
                radius="md"
                styles={{
                  input: {
                    background: "var(--mantine-color-cineSphereDark-1)",
                    border: "1px solid var(--mantine-color-default-border)",
                    color: "white",
                  },
                }}
              />
            </Box>

            <Group justify="flex-end" gap="sm">
              <Button variant="subtle" c="gray.5" onClick={handleClose}>
                Cancel
              </Button>
              <Button
                variant="gradient"
                gradient={{ from: "violet", to: "pink", deg: 135 }}
                onClick={handleSubmit}
                loading={submitting}
              >
                Add to Diary
              </Button>
            </Group>
          </>
        )}
      </Stack>
    </Modal>
  );
}
