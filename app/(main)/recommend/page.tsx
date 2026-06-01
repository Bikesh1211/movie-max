"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Badge,
  Box,
  Button,
  Chip,
  Group,
  Image,
  Paper,
  SegmentedControl,
  Tabs,
  Text,
  TextInput,
  Title,
  CopyButton,
  Tooltip,
  ActionIcon,
  Stack,
  Skeleton,
} from "@mantine/core";
import {
  Check,
  ChevronRight,
  RefreshCw,
  Search,
  Share2,
  Shuffle,
  Sparkles,
  Info,
  Film,
} from "lucide-react";
import Link from "next/link";

import { tmdbImage } from "@/lib/tmdb/client";

const MOODS = [
  { emoji: "🎭", label: "Surprise Me", genre: null },
  { emoji: "😂", label: "Feel-Good", genre: "35,10751,10402" },
  { emoji: "😨", label: "Scary", genre: "27,9648,53" },
  { emoji: "😢", label: "Emotional", genre: "18,10749" },
  { emoji: "🤯", label: "Epic", genre: "12,14,878,10752" },
  { emoji: "🧠", label: "Thoughtful", genre: "99,36" },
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

interface AlgorithmMeta {
  name: string;
  totalScore: number;
  genreMatchScore: number;
  ratingScore: number;
  popularityScore: number;
  explanation: string;
  candidatesConsidered: number;
  basedOn: { watchedCount: number; topGenres: string[] };
}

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
  algorithm: AlgorithmMeta;
}

interface SearchResult {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  vote_average: number;
  media_type: string;
}

interface SimilarMovie {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  vote_average: number;
}

const genreLabels: Record<number, string> = Object.fromEntries(
  GENRES.map((g) => [g.id, g.label]),
);

const shareUrl = (pick: Recommendation) =>
  `${window.location.origin}/${pick.type === "tv" ? "tv" : "movies"}/${pick.id}`;

function SearchTab() {
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<SearchResult | null>(null);
  const [similarMovies, setSimilarMovies] = useState<SimilarMovie[]>([]);
  const [similarLoading, setSimilarLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const searchRef = useRef<HTMLDivElement>(null);

  const handleSearch = useCallback((value: string) => {
    setQuery(value);
    setSelectedMovie(null);
    setSimilarMovies([]);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (value.length < 2) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/search?type=movie&query=${encodeURIComponent(value)}`);
        const json = await res.json();
        setSearchResults(json.data || []);
        setShowDropdown(true);
      } catch {
        setSearchResults([]);
      }
      setSearching(false);
    }, 400);
  }, []);

  const handleSelectMovie = useCallback(async (movie: SearchResult) => {
    setSelectedMovie(movie);
    setShowDropdown(false);
    setQuery(movie.title);
    setSimilarLoading(true);
    try {
      const res = await fetch(`/api/movies/${movie.id}/similar`);
      const json = await res.json();
      setSimilarMovies(json.data || []);
    } catch {
      setSimilarMovies([]);
    }
    setSimilarLoading(false);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <Stack gap="lg">
      <Box ref={searchRef} style={{ position: "relative" }}>
        <TextInput
          placeholder="Search for a movie..."
          value={query}
          onChange={(e) => handleSearch(e.currentTarget.value)}
          onFocus={() => searchResults.length > 0 && setShowDropdown(true)}
          leftSection={<Search size={16} />}
          size="md"
          radius="md"
        />

        {showDropdown && searchResults.length > 0 && (
          <Paper
            withBorder
            radius="md"
            style={{
              position: "absolute",
              top: "100%",
              left: 0,
              right: 0,
              zIndex: 100,
              marginTop: 4,
              maxHeight: 360,
              overflow: "auto",
            }}
          >
            {searching && (
              <Box p="sm">
                <Text size="sm" c="dimmed">Searching...</Text>
              </Box>
            )}
            {!searching && searchResults.slice(0, 8).map((movie) => (
              <Box
                key={movie.id}
                onClick={() => handleSelectMovie(movie)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "8px 12px",
                  cursor: "pointer",
                  transition: "background 0.15s",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.backgroundColor = "var(--mantine-color-dark-5)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.backgroundColor = "transparent";
                }}
              >
                {movie.poster_path ? (
                  <Image
                    src={tmdbImage.poster(movie.poster_path, "w92") ?? ""}
                    alt=""
                    fit="cover"
                    radius="sm"
                    style={{ width: 36, height: 54, flexShrink: 0 }}
                  />
                ) : (
                  <Box
                    style={{
                      width: 36,
                      height: 54,
                      borderRadius: 4,
                      background: "var(--mantine-color-dark-5)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Film size={16} />
                  </Box>
                )}
                <Box style={{ flex: 1, minWidth: 0 }}>
                  <Text size="sm" fw={500} truncate>{movie.title}</Text>
                  <Text size="xs" c="dimmed">
                    {movie.release_date?.slice(0, 4) || "Unknown"} · {movie.vote_average?.toFixed(1) || "?"}
                  </Text>
                </Box>
              </Box>
            ))}
          </Paper>
        )}
      </Box>

      {selectedMovie && (
        <>
          <Paper withBorder p="sm" radius="md">
            <Group gap="md">
              {selectedMovie.poster_path && (
                <Image
                  src={tmdbImage.poster(selectedMovie.poster_path, "w92") ?? ""}
                  alt={selectedMovie.title}
                  fit="cover"
                  radius="sm"
                  style={{ width: 50, height: 75, flexShrink: 0 }}
                />
              )}
              <Box style={{ flex: 1 }}>
                <Text fw={600} size="md">{selectedMovie.title}</Text>
                <Text size="sm" c="dimmed">
                  {selectedMovie.release_date?.slice(0, 4) || "Unknown"} · {selectedMovie.vote_average?.toFixed(1) || "N/A"}
                </Text>
              </Box>
              <Button
                component={Link}
                href={`/movies/${selectedMovie.id}`}
                variant="light"
                color="gray"
                size="sm"
                radius="md"
                rightSection={<ChevronRight size={14} />}
              >
                View
              </Button>
            </Group>
          </Paper>

          <Box>
            <Group gap="xs" mb="md">
              <Text fw={600} size="sm">Similar Movies</Text>
              <Badge size="sm" variant="light" color="blue">
                via TMDB Similar Movies Algorithm
              </Badge>
            </Group>

            {similarLoading ? (
              <Group gap="md" wrap="nowrap">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Box key={i} style={{ width: 130, flexShrink: 0 }}>
                    <Skeleton height={195} radius="md" mb={6} />
                    <Skeleton height={14} width="80%" mb={4} />
                    <Skeleton height={12} width="50%" />
                  </Box>
                ))}
              </Group>
            ) : similarMovies.length > 0 ? (
              <Box
                style={{
                  overflowX: "auto",
                  scrollbarWidth: "thin",
                  paddingBottom: 8,
                }}
              >
                <Group gap="md" wrap="nowrap">
                  {similarMovies.map((movie) => (
                    <Box
                      key={movie.id}
                      component={Link}
                      href={`/movies/${movie.id}`}
                      style={{
                        width: 130,
                        flexShrink: 0,
                        textDecoration: "none",
                        color: "inherit",
                      }}
                    >
                      <Image
                        src={tmdbImage.poster(movie.poster_path, "w185") ?? ""}
                        alt={movie.title}
                        fit="cover"
                        radius="md"
                        style={{
                          width: 130,
                          height: 195,
                          backgroundColor: "var(--mantine-color-dark-6)",
                        }}
                      />
                      <Text size="sm" fw={500} lineClamp={1} mt={6}>
                        {movie.title}
                      </Text>
                      <Group gap={4}>
                        <Text size="xs" c="dimmed">
                          {movie.release_date?.slice(0, 4) || "?"}
                        </Text>
                        <Badge size="xs" color="yellow" variant="filled">
                          {movie.vote_average?.toFixed(1) || "?"}
                        </Badge>
                      </Group>
                    </Box>
                  ))}
                </Group>
              </Box>
            ) : (
              <Text size="sm" c="dimmed">
                {selectedMovie ? "No similar movies found." : "Select a movie to see recommendations."}
              </Text>
            )}

            {similarMovies.length > 0 && (
              <Paper p="sm" radius="sm" withBorder mt="md" style={{ backgroundColor: "var(--mantine-color-dark-6)" }}>
                <Group gap="xs" mb={2}>
                  <Info size={14} />
                  <Text size="xs" fw={600}>TMDB Similar Movies Algorithm</Text>
                </Group>
                <Text size="xs" c="dimmed">
                  TMDB computes similarity based on genre overlap, keywords, cast &amp; crew connections, and user co-viewing patterns across its platform
                </Text>
              </Paper>
            )}
          </Box>
        </>
      )}

      {!selectedMovie && (
        <Box ta="center" py="xl">
          <Search size={72} style={{ opacity: 0.08 }} />
          <Text c="dimmed" mt="md" size="sm">
            Search for a movie to find similar recommendations
          </Text>
        </Box>
      )}
    </Stack>
  );
}

function MoodTab() {
  const [mood, setMood] = useState<string | null>(null);
  const [type, setType] = useState("any");
  const [genre, setGenre] = useState<number | null>(null);
  const [result, setResult] = useState<Recommendation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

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
        setResult({ ...json.data, algorithm: json.algorithm || json.data.algorithm });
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
    <Stack gap="lg">
      <Box>
        <Text size="sm" fw={600} mb="sm" c="dimmed">How are you feeling?</Text>
        <Group gap={8} wrap="wrap">
          {MOODS.map((m) => (
            <Chip
              key={m.label}
              checked={mood === m.genre}
              onChange={() => handleMoodSelect(m.genre)}
              variant={mood === m.genre ? "filled" : "outline"}
              radius="xl"
              size="md"
            >
              <Group gap={4}>
                <Text style={{ fontSize: 16 }}>{m.emoji}</Text>
                {m.label}
              </Group>
            </Chip>
          ))}
        </Group>
      </Box>

      <Box>
        <Text size="sm" fw={600} mb="sm" c="dimmed">Type</Text>
        <SegmentedControl
          value={type}
          onChange={setType}
          data={TYPE_OPTIONS}
          fullWidth
          size="sm"
        />
      </Box>

      <Box>
        <Text size="sm" fw={600} mb="sm" c="dimmed">
          Genre {mood && <Text component="span" size="xs" c="dimmed">(mood overrides genre)</Text>}
        </Text>
        <Box style={{ overflowX: "auto", scrollbarWidth: "none" }}>
          <Group gap={6} wrap="nowrap">
            <Chip
              checked={genre === null}
              onChange={() => setGenre(null)}
              variant={genre === null ? "filled" : "outline"}
              size="sm"
              radius="xl"
              disabled={!!mood}
            >
              All Genres
            </Chip>
            {GENRES.map((g) => (
              <Chip
                key={g.id}
                checked={g.id === genre}
                onChange={() => setGenre(g.id === genre ? null : g.id)}
                variant={g.id === genre ? "filled" : "outline"}
                size="sm"
                radius="xl"
                disabled={!!mood}
              >
                {g.label}
              </Chip>
            ))}
          </Group>
        </Box>
      </Box>

      <Button
        size="lg"
        radius="md"
        onClick={pick}
        loading={loading}
        leftSection={result ? <RefreshCw size={18} /> : <Sparkles size={18} />}
        fullWidth
      >
        {loading ? "Finding..." : result ? "Shuffle Again" : "Pick for Me"}
      </Button>

      {error && <Text c="dimmed" size="sm" ta="center">Couldn&apos;t find anything. Try changing filters.</Text>}

      {result && !loading && (
        <Paper radius="md" withBorder style={{ overflow: "hidden" }}>
          <Box style={{ display: "flex", flexDirection: "column", gap: 20, padding: 24 }}>
            <Group gap={16} align="flex-start" wrap="nowrap">
              {result.poster_path && (
                <Box style={{ flexShrink: 0 }}>
                  <Image
                    src={tmdbImage.poster(result.poster_path, "w342") ?? ""}
                    alt={result.title}
                    fit="cover"
                    radius="md"
                    style={{ width: 110, height: 165 }}
                  />
                </Box>
              )}

              <Box style={{ flex: 1, minWidth: 0 }}>
                <Group gap={8} mb={6}>
                  <Badge size="sm" color={result.type === "movie" ? "blue" : "grape"}>
                    {result.type === "movie" ? "Movie" : "TV Show"}
                  </Badge>
                  {result.year && <Text size="sm" c="dimmed">{result.year}</Text>}
                  <Badge size="sm" color="yellow" variant="filled">
                    {result.vote_average.toFixed(1)}
                  </Badge>
                </Group>

                <Title
                  order={2}
                  style={{ fontFamily: "var(--font-display)", fontSize: 26, lineHeight: 1.2 }}
                  mb={6}
                >
                  {result.title}
                </Title>

                {result.overview && (
                  <Text size="sm" c="dimmed" lineClamp={3}>{result.overview}</Text>
                )}
              </Box>
            </Group>

            <Group gap={6} wrap="wrap">
              {result.genre_ids.map((id) => {
                const name = genreLabels[id];
                return name ? (
                  <Badge key={id} size="sm" radius="xl" variant="outline" color="gray">
                    {name}
                  </Badge>
                ) : null;
              })}
            </Group>

            {result.algorithm && (
              <Paper p="sm" radius="sm" withBorder style={{ backgroundColor: "var(--mantine-color-dark-6)" }}>
                <Group gap="xs" mb={4}>
                  <Info size={14} />
                  <Text size="xs" fw={600}>{result.algorithm.name}</Text>
                </Group>
                <Text size="xs" c="dimmed">
                  {result.algorithm.explanation}
                  {result.algorithm.basedOn.watchedCount > 0 && (
                    <> &middot; Based on {result.algorithm.basedOn.watchedCount} watched movies</>
                  )}
                  {result.algorithm.candidatesConsidered > 0 && (
                    <> &middot; {result.algorithm.candidatesConsidered} candidates evaluated</>
                  )}
                </Text>
              </Paper>
            )}

            <Group gap="sm" wrap="wrap">
              <Button
                component={Link}
                href={`/${result.type === "tv" ? "tv" : "movies"}/${result.id}`}
                variant="light"
                color="gray"
                radius="md"
                rightSection={<ChevronRight size={16} />}
                style={{ flex: 1 }}
              >
                View Details
              </Button>

              <CopyButton value={shareUrl(result)} timeout={2000}>
                {({ copied, copy }) => (
                  <Tooltip label={copied ? "Copied!" : "Share"} withArrow>
                    <ActionIcon variant="light" color="gray" size="lg" radius="md" onClick={copy} style={{ width: 42, height: 42 }}>
                      {copied ? <Check size={18} /> : <Share2 size={18} />}
                    </ActionIcon>
                  </Tooltip>
                )}
              </CopyButton>

              <Tooltip label="Shuffle" withArrow>
                <ActionIcon variant="light" color="gray" size="lg" radius="md" onClick={pick} loading={loading} style={{ width: 42, height: 42 }}>
                  <Shuffle size={18} />
                </ActionIcon>
              </Tooltip>
            </Group>
          </Box>
        </Paper>
      )}

      {!result && !loading && !error && (
        <Box ta="center" py="xl">
          <Shuffle size={72} style={{ opacity: 0.08 }} />
          <Text c="dimmed" mt="md" size="sm">Pick a mood and hit the button</Text>
        </Box>
      )}
    </Stack>
  );
}

export default function RecommendPage() {
  return (
    <Box maw={960} mx="auto" py={{ base: "md", md: "xl" }} px="md">
      <Box ta="center" mb="xl">
        <Text
          size="xs"
          fw={700}
          c="dimmed"
          style={{ letterSpacing: 2, textTransform: "uppercase" }}
          mb={4}
        >
          Movie Discovery
        </Text>
        <Title
          order={1}
          style={{
            fontFamily: "var(--font-display)",
            lineHeight: 1.1,
            fontSize: "clamp(28px, 5vw, 48px)",
          }}
        >
          Recommend Movie
        </Title>
        <Text c="dimmed" size="md" mt="sm" maw={520} mx="auto">
          Find your next favorite movie — search by title or pick by mood
        </Text>
      </Box>

      <Paper p="xl" radius="md" withBorder>
        <Tabs defaultValue="search">
          <Tabs.List mb="lg">
            <Tabs.Tab value="search" leftSection={<Search size={16} />}>
              Search a Movie
            </Tabs.Tab>
            <Tabs.Tab value="mood" leftSection={<Sparkles size={16} />}>
              By Mood
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="search">
            <SearchTab />
          </Tabs.Panel>

          <Tabs.Panel value="mood">
            <MoodTab />
          </Tabs.Panel>
        </Tabs>
      </Paper>
    </Box>
  );
}
