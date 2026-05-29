"use client";

import { useState } from "react";
import {
  Box,
  Button,
  Group,
  Image,
  Modal,
  Paper,
  Stack,
  Text,
  TextInput,
  Textarea,
  SegmentedControl,
  ActionIcon,
} from "@mantine/core";
import { Search, X, Plus } from "lucide-react";
import { useRouter } from "next/navigation";

interface MovieOption {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
}

interface MatchupEntry {
  movieA: MovieOption | null;
  movieB: MovieOption | null;
}

interface CreateBattleModalProps {
  opened: boolean;
  onClose: () => void;
}

export function CreateBattleModal({ opened, onClose }: CreateBattleModalProps) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [expiresIn, setExpiresIn] = useState("7");
  const [matchups, setMatchups] = useState<MatchupEntry[]>([{ movieA: null, movieB: null }]);
  const [searchFor, setSearchFor] = useState<{ matchupIdx: number; side: "movieA" | "movieB" } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<MovieOption[]>([]);
  const [searching, setSearching] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function handleSearch(query: string) {
    setSearchQuery(query);
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    setError("");
    fetch(`/api/movies?query=${encodeURIComponent(query)}`)
      .then((r) => r.json())
      .then((json) => {
        setSearchResults((json.data || []).slice(0, 6));
        setSearching(false);
      })
      .catch(() => setSearching(false));
  }

  function selectMovie(movie: MovieOption) {
    if (!searchFor) return;
    const { matchupIdx, side } = searchFor;
    const updated = [...matchups];
    updated[matchupIdx] = { ...updated[matchupIdx], [side]: movie };
    setMatchups(updated);
    setSearchFor(null);
    setSearchQuery("");
    setSearchResults([]);
  }

  function addMatchup() {
    setMatchups([...matchups, { movieA: null, movieB: null }]);
  }

  function removeMatchup(idx: number) {
    setMatchups(matchups.filter((_, i) => i !== idx));
  }

  async function handleSubmit() {
    setError("");
    if (!title.trim()) { setError("Title is required"); return; }
    if (matchups.some((m) => !m.movieA || !m.movieB)) {
      setError("Complete all matchups before publishing");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/battles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || null,
          expiresInDays: expiresIn === "manual" ? null : Number(expiresIn),
          matchups: matchups.map((m) => ({
            movieAId: m.movieA!.id,
            movieBId: m.movieB!.id,
          })),
        }),
      });

      const json = await res.json();
      if (!res.ok) { setError(json.error || "Failed to create battle"); return; }

      onClose();
      router.push(`/battles/${json.data.id}`);
    } catch {
      setError("Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  function closeSearch() {
    setSearchFor(null);
    setSearchQuery("");
    setSearchResults([]);
  }

  const addButtonEnabled = matchups.length < 10 && matchups.every((m) => m.movieA && m.movieB);

  return (
    <>
      <Modal opened={opened} onClose={onClose} title="Create a Battle" size="lg" radius="lg" centered>
        <Stack gap="md">
          <TextInput
            label="Battle title"
            placeholder="e.g. Nolan vs Tarantino"
            value={title}
            onChange={(e) => setTitle(e.currentTarget.value)}
            maxLength={200}
            required
          />
          <Textarea
            label="Description (optional)"
            placeholder="What's this battle about?"
            value={description}
            onChange={(e) => setDescription(e.currentTarget.value)}
            minRows={2}
            autosize
          />
          <Box>
            <Text size="sm" fw={500} mb={4}>Duration</Text>
            <SegmentedControl
              value={expiresIn}
              onChange={setExpiresIn}
              data={[
                { label: "1 day", value: "1" },
                { label: "3 days", value: "3" },
                { label: "7 days", value: "7" },
                { label: "Manual", value: "manual" },
              ]}
              fullWidth
            />
          </Box>

          <Text fw={600} size="sm" mt="sm">Matchups</Text>
          {matchups.map((matchup, idx) => (
            <Paper key={idx} p="sm" radius="md" withBorder style={{ position: "relative" }}>
              {matchups.length > 1 && (
                <ActionIcon
                  variant="subtle"
                  color="red"
                  size="sm"
                  style={{ position: "absolute", top: 8, right: 8, zIndex: 1 }}
                  onClick={() => removeMatchup(idx)}
                >
                  <X size={14} />
                </ActionIcon>
              )}
              <Group gap="md" wrap="nowrap" align="center">
                <MovieSelector
                  label="Movie A"
                  movie={matchup.movieA}
                  onSelect={() => setSearchFor({ matchupIdx: idx, side: "movieA" })}
                />
                <Text size="lg" fw={900} c="dimmed" style={{ fontFamily: "var(--font-display)" }}>VS</Text>
                <MovieSelector
                  label="Movie B"
                  movie={matchup.movieB}
                  onSelect={() => setSearchFor({ matchupIdx: idx, side: "movieB" })}
                />
              </Group>
            </Paper>
          ))}

          {addButtonEnabled && (
            <Button
              variant="outline"
              leftSection={<Plus size={16} />}
              onClick={addMatchup}
              fullWidth
              radius="xl"
            >
              Add Matchup
            </Button>
          )}

          {error && <Text size="sm" c="red">{error}</Text>}

          <Button
            variant="gradient"
            gradient={{ from: "#7c3aed", to: "#ec4899", deg: 135 }}
            radius="xl"
            fullWidth
            loading={submitting}
            disabled={!title.trim() || matchups.some((m) => !m.movieA || !m.movieB)}
            onClick={handleSubmit}
          >
            Publish Battle
          </Button>
        </Stack>
      </Modal>

      <Modal
        opened={!!searchFor}
        onClose={closeSearch}
        title="Search for a movie"
        size="sm"
        radius="lg"
        centered
      >
        <TextInput
          placeholder="Search movies..."
          leftSection={<Search size={16} />}
          value={searchQuery}
          onChange={(e) => handleSearch(e.currentTarget.value)}
          autoFocus
        />
        <Stack gap="xs" mt="md">
          {searchResults.map((m) => (
            <Paper
              key={m.id}
              p="sm"
              radius="md"
              withBorder
              style={{ cursor: "pointer" }}
              onClick={() => selectMovie(m)}
            >
              <Group gap="sm">
                {m.poster_path ? (
                  <Image
                    src={`https://image.tmdb.org/t/p/w92${m.poster_path}`}
                    alt={m.title}
                    w={36}
                    h={54}
                    style={{ borderRadius: 6, objectFit: "cover" }}
                  />
                ) : (
                  <Box style={{ width: 36, height: 54, borderRadius: 6, background: "var(--mantine-color-cineSphereDark-3)" }} />
                )}
                <div>
                  <Text size="sm" fw={500}>{m.title}</Text>
                  <Text size="xs" c="dimmed">{m.release_date?.slice(0, 4)}</Text>
                </div>
              </Group>
            </Paper>
          ))}
          {searchQuery.length >= 2 && !searchResults.length && !searching && (
            <Text size="sm" c="dimmed" ta="center">No movies found</Text>
          )}
        </Stack>
      </Modal>
    </>
  );
}

interface MovieSelectorProps {
  label: string;
  movie: MovieOption | null;
  onSelect: () => void;
}

function MovieSelector({ label, movie, onSelect }: MovieSelectorProps) {
  return (
    <Box
      ta="center"
      style={{ flex: 1, cursor: "pointer", maxWidth: 140 }}
      onClick={onSelect}
    >
      {movie ? (
        <>
          {movie.poster_path ? (
            <Image
              src={`https://image.tmdb.org/t/p/w92${movie.poster_path}`}
              alt={movie.title}
              w={60}
              h={90}
              style={{ borderRadius: 8, objectFit: "cover", margin: "0 auto" }}
            />
          ) : (
            <Box style={{ width: 60, height: 90, borderRadius: 8, background: "var(--mantine-color-cineSphereDark-3)", margin: "0 auto" }} />
          )}
          <Text size="xs" mt={4} fw={500} lineClamp={1}>{movie.title}</Text>
        </>
      ) : (
        <Box
          style={{
            width: 60,
            height: 90,
            borderRadius: 8,
            border: "2px dashed var(--mantine-color-cineSphereDark-3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto",
          }}
        >
          <Text size="xs" c="dimmed">{label}</Text>
        </Box>
      )}
    </Box>
  );
}
