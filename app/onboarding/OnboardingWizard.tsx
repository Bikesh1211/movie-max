"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Title,
  Text,
  Button,
  Group,
  Stack,
  Paper,
  Avatar,
  TextInput,
  Card,
  SimpleGrid,
  Badge,
  CloseButton,
  ActionIcon,
  Rating,
  Textarea,
  RingProgress,
  Center,
  Loader,
  Image,
} from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import {
  Search,
  Film,
  Check,
  Users,
  ArrowRight,
  ArrowLeft,
  Star,
  Bookmark,
  Plus,
} from "lucide-react";
import { GENRES } from "@/lib/tmdb/genres";

interface SuggestedUser {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
}

interface MovieResult {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  vote_average: number;
}

interface OnboardingWizardProps {
  suggestedUsers: SuggestedUser[];
}

type Step = 1 | 2 | 3;

export function OnboardingWizard({ suggestedUsers }: OnboardingWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [selectedGenres, setSelectedGenres] = useState<{ id: number; name: string }[]>([]);
  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch] = useDebouncedValue(searchQuery, 400);
  const [searchResults, setSearchResults] = useState<MovieResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<MovieResult | null>(null);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewContent, setReviewContent] = useState("");

  useEffect(() => {
    if (!debouncedSearch.trim()) {
      setSearchResults([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    fetch(`/api/movies?query=${encodeURIComponent(debouncedSearch)}`)
      .then((r) => r.json())
      .then((json) => setSearchResults(json.data || []))
      .catch(() => setSearchResults([]))
      .finally(() => setSearching(false));
  }, [debouncedSearch]);

  const toggleGenre = (genre: { id: number; name: string }) => {
    setSelectedGenres((prev) =>
      prev.some((g) => g.id === genre.id)
        ? prev.filter((g) => g.id !== genre.id)
        : [...prev, genre],
    );
  };

  const followUser = async (userId: string) => {
    if (followingIds.has(userId)) return;
    try {
      await fetch("/api/social/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ followingId: userId }),
      });
      setFollowingIds((prev) => new Set(prev).add(userId));
    } catch {
      // silently fail — not critical for onboarding
    }
  };

  const followAll = async () => {
    const unfollowed = suggestedUsers.filter((u) => !followingIds.has(u.id));
    await Promise.all(unfollowed.map((u) => followUser(u.id)));
  };

  const addToWatchlist = async () => {
    if (!selectedMovie) return;
    try {
      await fetch("/api/watchlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movieId: selectedMovie.id }),
      });
      // added successfully
    } catch {
      // silently fail
    }
  };

  const submitReview = async () => {
    if (!selectedMovie || !reviewRating) return;
    try {
      await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          movieId: selectedMovie.id,
          rating: reviewRating,
          content: reviewContent || `${reviewRating}/5 — quick review`,
        }),
      });
      // review posted
    } catch {
      // silently fail
    }
  };

  const completeOnboarding = async () => {
    setLoading(true);
    try {
      await fetch("/api/user/onboarding/complete", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ favoriteGenres: selectedGenres }),
      });
      router.push("/");
      router.refresh();
    } catch {
      setLoading(false);
    }
  };

  const canContinue = () => {
    if (step === 1) return selectedGenres.length > 0;
    return true;
  };

  const canFinish = () => {
    return selectedGenres.length > 0;
  };

  const renderStepIndicator = () => (
    <Group justify="center" gap="xl" mb="xl">
      {([1, 2, 3] as const).map((s) => (
        <Group key={s} gap="xs">
          <RingProgress
            size={36}
            thickness={4}
            sections={[
              {
                value: step > s ? 100 : step === s ? 0 : 0,
                color: step > s ? "green" : step === s ? "violet" : "gray",
              },
            ]}
            label={
              <Center>
                {step > s ? (
                  <Check size={16} />
                ) : (
                  <Text size="xs" fw={700}>{s}</Text>
                )}
              </Center>
            }
          />
          <Text size="sm" c={step === s ? "white" : "dimmed"}>
            {s === 1 ? "Genres" : s === 2 ? "People" : "Movie"}
          </Text>
        </Group>
      ))}
    </Group>
  );

  const renderStep1 = () => (
    <Stack gap="lg">
      <Stack gap="xs">
        <Title order={2} ta="center">Pick your favorite genres</Title>
        <Text c="dimmed" ta="center" size="sm">
          Select a few genres you love. We'll use these to personalize your feed.
        </Text>
      </Stack>
      <SimpleGrid cols={{ base: 3, sm: 4, md: 5 }} spacing="sm">
        {GENRES.map((genre) => {
          const selected = selectedGenres.some((g) => g.id === genre.id);
          return (
            <Paper
              key={genre.id}
              p="xs"
              radius="md"
              style={{
                cursor: "pointer",
                border: selected ? "2px solid var(--mantine-color-violet-6)" : "2px solid transparent",
                background: selected ? "var(--mantine-color-violet-5)" : "var(--mantine-color-gray-8)",
                transition: "all 0.15s ease",
              }}
              onClick={() => toggleGenre(genre)}
            >
              <Text ta="center" size="sm" fw={selected ? 700 : 400} c={selected ? "white" : "gray.3"}>
                {genre.name}
              </Text>
            </Paper>
          );
        })}
      </SimpleGrid>
      {selectedGenres.length > 0 && (
        <Group justify="center" gap="xs">
          {selectedGenres.map((g) => (
            <Badge key={g.id} color="violet" rightSection={
              <CloseButton
                size="xs"
                onClick={(e) => { e.stopPropagation(); toggleGenre(g); }}
                style={{ color: "white" }}
              />
            }>
              {g.name}
            </Badge>
          ))}
        </Group>
      )}
    </Stack>
  );

  const renderStep2 = () => (
    <Stack gap="lg">
      <Stack gap="xs">
        <Title order={2} ta="center">Follow some people</Title>
        <Text c="dimmed" ta="center" size="sm">
          Follow creators and cinephiles to populate your feed.
        </Text>
      </Stack>
      {suggestedUsers.length > 0 && (
        <Group justify="center">
          <Button
            variant="light"
            color="violet"
            size="sm"
            onClick={followAll}
            leftSection={<Users size={16} />}
          >
            Follow All
          </Button>
        </Group>
      )}
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
        {suggestedUsers.length === 0 && (
          <Text c="dimmed" ta="center">No users to suggest yet. Invite your friends!</Text>
        )}
        {suggestedUsers.map((user) => {
          const isFollowing = followingIds.has(user.id);
          return (
            <Card key={user.id} padding="sm" radius="md" withBorder>
              <Group gap="sm" wrap="nowrap">
                <Avatar
                  src={user.avatarUrl}
                  alt={user.displayName}
                  size="md"
                  radius="xl"
                  color="violet"
                >
                  {user.displayName.charAt(0)}
                </Avatar>
                <Stack gap={0} style={{ flex: 1 }} miw={0}>
                  <Text size="sm" fw={600} truncate>{user.displayName}</Text>
                  <Text size="xs" c="dimmed" truncate>@{user.username}</Text>
                </Stack>
                <Button
                  size="xs"
                  variant={isFollowing ? "filled" : "light"}
                  color={isFollowing ? "green" : "violet"}
                  onClick={() => followUser(user.id)}
                  leftSection={isFollowing ? <Check size={14} /> : undefined}
                >
                  {isFollowing ? "Following" : "Follow"}
                </Button>
              </Group>
            </Card>
          );
        })}
      </SimpleGrid>
    </Stack>
  );

  const renderStep3 = () => (
    <Stack gap="lg">
      <Stack gap="xs">
        <Title order={2} ta="center">Pick your first movie</Title>
        <Text c="dimmed" ta="center" size="sm">
          Search for a movie to add to your watchlist or write a quick review.
        </Text>
      </Stack>
      <TextInput
        placeholder="Search for a movie..."
        leftSection={<Search size={18} />}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.currentTarget.value)}
        size="md"
        radius="xl"
      />
      {searching && (
        <Center><Loader size="sm" /></Center>
      )}
      {searchResults.length > 0 && !selectedMovie && (
        <Stack gap="xs">
          {searchResults.slice(0, 6).map((movie) => (
            <Paper
              key={movie.id}
              p="sm"
              radius="md"
              style={{
                cursor: "pointer",
                background: "var(--mantine-color-gray-8)",
              }}
              onClick={() => setSelectedMovie(movie)}
            >
              <Group gap="sm" wrap="nowrap">
                <Image
                  src={movie.poster_path ? `https://image.tmdb.org/t/p/w92${movie.poster_path}` : null}
                  alt={movie.title}
                  w={46}
                  h={69}
                  fit="cover"
                  radius="sm"
                />
                <Stack gap={0} style={{ flex: 1 }} miw={0}>
                  <Text size="sm" fw={600} truncate>{movie.title}</Text>
                  <Text size="xs" c="dimmed">{movie.release_date?.slice(0, 4) || ""}</Text>
                </Stack>
                <ActionIcon variant="light" color="violet" radius="xl" size="lg">
                  <Plus size={18} />
                </ActionIcon>
              </Group>
            </Paper>
          ))}
        </Stack>
      )}
      {selectedMovie && (
        <Paper p="md" radius="md" withBorder>
          <Stack gap="sm">
            <Group justify="space-between">
              <Group gap="sm">
                <Image
                  src={selectedMovie.poster_path ? `https://image.tmdb.org/t/p/w92${selectedMovie.poster_path}` : null}
                  alt={selectedMovie.title}
                  w={46}
                  h={69}
                  fit="cover"
                  radius="sm"
                />
                <Stack gap={0}>
                  <Text fw={600}>{selectedMovie.title}</Text>
                  <Text size="xs" c="dimmed">{selectedMovie.release_date?.slice(0, 4) || ""}</Text>
                </Stack>
              </Group>
              <Button variant="subtle" color="gray" size="compact-sm" onClick={() => setSelectedMovie(null)}>
                Change
              </Button>
            </Group>
            <Group gap="sm">
              <Button
                variant="light"
                color="violet"
                leftSection={<Bookmark size={16} />}
                onClick={addToWatchlist}
              >
                Add to Watchlist
              </Button>
              <Button
                variant="outline"
                color="yellow"
                leftSection={<Star size={16} />}
                onClick={() => setReviewRating(1)}
              >
                Write Review
              </Button>
            </Group>
            {reviewRating > 0 && (
              <Paper p="sm" radius="md" style={{ background: "var(--mantine-color-gray-8)" }}>
                <Stack gap="sm">
                  <Rating value={reviewRating} onChange={setReviewRating} size="lg" />
                  <Textarea
                    placeholder="What did you think?"
                    value={reviewContent}
                    onChange={(e) => setReviewContent(e.currentTarget.value)}
                    minRows={2}
                    autosize
                  />
                  <Button size="sm" onClick={submitReview} leftSection={<Star size={16} />}>
                    Post Review
                  </Button>
                </Stack>
              </Paper>
            )}
          </Stack>
        </Paper>
      )}
      {!selectedMovie && searchResults.length === 0 && !searching && !searchQuery && (
        <Center py="xl">
          <Stack align="center" gap="xs">
            <Film size={48} style={{ opacity: 0.3 }} />
            <Text c="dimmed" size="sm">Search for a movie to get started</Text>
          </Stack>
        </Center>
      )}
    </Stack>
  );

  return (
    <Paper
      p="xl"
      radius="lg"
      style={{
        background: "var(--mantine-color-cineSphereDark-1)",
        maxWidth: 640,
        width: "100%",
        margin: "0 auto",
      }}
    >
      {renderStepIndicator()}
      {step === 1 && renderStep1()}
      {step === 2 && renderStep2()}
      {step === 3 && renderStep3()}
      <Group justify="space-between" mt="xl">
        <Button
          variant="subtle"
          color="gray"
          onClick={() => setStep((prev) => (prev > 1 ? (prev - 1) as Step : prev))}
          disabled={step === 1}
          leftSection={<ArrowLeft size={16} />}
        >
          Back
        </Button>
        {step < 3 ? (
          <Button
            onClick={() => setStep((prev) => (prev + 1) as Step)}
            disabled={!canContinue()}
            rightSection={<ArrowRight size={16} />}
          >
            Continue
          </Button>
        ) : (
          <Group gap="sm">
            <Button variant="subtle" color="gray" onClick={completeOnboarding} loading={loading}>
              Skip
            </Button>
            <Button onClick={completeOnboarding} loading={loading} disabled={!canFinish()}>
              Finish
            </Button>
          </Group>
        )}
      </Group>
    </Paper>
  );
}
