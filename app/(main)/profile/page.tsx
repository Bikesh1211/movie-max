"use client";

import { useEffect, useState } from "react";
import {
  Avatar,
  Badge,
  Box,
  Button,
  Card,
  Group,
  Image,
  Modal,
  Paper,
  SimpleGrid,
  Stack,
  Tabs,
  Text,
  TextInput,
  Textarea,
  Title,
} from "@mantine/core";
import {
  Bookmark,
  Calendar,
  Edit3,
  Heart,
  Mail,
  CalendarDays,
  Film,
  Star,
  Users,
  UserPlus,
  Settings,
  Clapperboard,
  ChevronLeft,
  Plus,
  X,
} from "lucide-react";

import { GENRES } from "@/lib/tmdb/genres";

import { VerifiedBadge } from "@/components/shared/VerifiedBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { GridSkeleton } from "@/components/ui/LoadingSkeleton";

interface UserStats {
  reviewsCount: number;
  moviesCount: number;
  watchedCount: number;
  watchingCount: number;
  planToWatchCount: number;
  followersCount: number;
  followingCount: number;
}

interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bannerUrl: string | null;
  bio: string | null;
  isCreator: boolean;
  email: string;
  createdAt: string;
  stats: UserStats;
}

interface ReviewItem {
  id: string;
  content: string;
  rating: number;
  likes: number;
  createdAt: string;
  movie: { id: number; title: string; posterPath: string | null };
}

interface WatchlistItem {
  id: string;
  notes: string | null;
  createdAt: string;
  movie: { id: number; title: string; posterPath: string | null };
}

interface DiaryItem {
  id: string;
  rating: number | null;
  review: string | null;
  watchedAt: string;
  movie: { id: number; title: string; posterPath: string | null };
}

interface UserMovie {
  movie: {
    id: number;
    title: string;
    posterPath: string | null;
    releaseDate: string | null;
    voteAverage: number;
    genres: { id: number; name: string }[];
  };
  status: {
    reviewed: boolean;
    myRating: number | null;
    inWatchlist: boolean;
    diaried: boolean;
    watchedAt: string | null;
  };
}

interface FavoriteMovie {
  movie: {
    id: number;
    title: string;
    posterPath: string | null;
    releaseDate: string | null;
    voteAverage: number;
  };
  order: number;
}

interface FavoritePerson {
  personId: string;
  personName: string;
  personImage: string | null;
  role: "actor" | "director";
  order: number;
}

interface TasteSummary {
  topGenres: string[];
  summary: string | null;
}

function formatCount(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return count.toString();
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(dateStr);
}

function StatCard({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: number }) {
  return (
    <Paper p="sm" radius="md" style={{ flex: 1, textAlign: "center", background: "var(--mantine-color-cineSphereDark-2)" }}>
      <Stack gap={2} align="center">
        <Icon size={18} style={{ color: "var(--mantine-color-cineSphereViolet-5)" }} />
        <Text fw={700} size="lg">{formatCount(value)}</Text>
        <Text size="xs" c="dimmed">{label}</Text>
      </Stack>
    </Paper>
  );
}

export default function ProfilePage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [editDisplayName, setEditDisplayName] = useState("");
  const [editUsername, setEditUsername] = useState("");
  const [editBio, setEditBio] = useState("");

  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [userMovies, setUserMovies] = useState<{
    id: string;
    status: "plan_to_watch" | "watching" | "watched";
    rating: number | null;
    movie: { id: number; title: string; posterPath: string | null };
  }[]>([]);
  const [userMoviesLoading, setUserMoviesLoading] = useState(false);
  const [activeMovieTab, setActiveMovieTab] = useState<string>("watched");

  const [movies, setMovies] = useState<UserMovie[]>([]);
  const [moviesLoading, setMoviesLoading] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);

  const [favoriteMovies, setFavoriteMovies] = useState<FavoriteMovie[]>([]);
  const [favoritePeople, setFavoritePeople] = useState<FavoritePerson[]>([]);
  const [tasteSummary, setTasteSummary] = useState<TasteSummary>({ topGenres: [], summary: null });
  const [favoriteGenres, setFavoriteGenres] = useState<string[]>([]);
  const [recentlyWatched, setRecentlyWatched] = useState<{
    id: string;
    movie: { id: number; title: string; posterPath: string | null };
    watchedAt: string;
  }[]>([]);
  const [editGenres, setEditGenres] = useState<string[]>([]);
  const [genresOpen, setGenresOpen] = useState(false);

  useEffect(() => {
    fetch("/api/users/me")
      .then((r) => r.json())
      .then((json) => {
        setUser(json.data);
        setEditDisplayName(json.data.displayName);
        setEditUsername(json.data.username);
        setEditBio(json.data.bio || "");
        setLoading(false);
        loadTab("reviews", json.data.username);
      })
      .catch(() => setLoading(false));

    fetch("/api/user/favorites/movies")
      .then((r) => r.json())
      .then((json) => setFavoriteMovies(json.data || []))
      .catch(() => {});

    fetch("/api/user/favorites/people")
      .then((r) => r.json())
      .then((json) => setFavoritePeople(json.data || []))
      .catch(() => {});

    fetch("/api/user/taste-summary")
      .then((r) => r.json())
      .then((json) => setTasteSummary(json.data || { topGenres: [], summary: null }))
      .catch(() => {});

    fetch("/api/user/preferences/favorite_genres")
      .then((r) => r.json())
      .then((json) => {
        const raw = json.data || [];
        const names = raw.map((g: unknown) =>
          typeof g === "string" ? g : (g as { name: string }).name,
        );
        setFavoriteGenres(names);
        setEditGenres(names);
      })
      .catch(() => {});

    fetch("/api/user-movies?status=watched&limit=10")
      .then((r) => r.json())
      .then((json) => setRecentlyWatched(json.data || []))
      .catch(() => {});

  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function loadTab(tab: string, username?: string) {
    if (tab === "reviews" && !reviews.length && !reviewsLoading) {
      setReviewsLoading(true);
      fetch(`/api/reviews?username=${username}&limit=20`)
        .then((r) => r.json())
        .then((json) => { setReviews(json.data || []); setReviewsLoading(false); })
        .catch(() => setReviewsLoading(false));
    }
    if (tab === "movies" && !userMovies.length && !userMoviesLoading) {
      setUserMoviesLoading(true);
      fetch("/api/user-movies")
        .then((r) => r.json())
        .then((json) => { setUserMovies(json.data || []); setUserMoviesLoading(false); })
        .catch(() => setUserMoviesLoading(false));
    }
    if (tab === "catalog" && !movies.length && !moviesLoading) {
      setMoviesLoading(true);
      fetch("/api/users/me/movies")
        .then((r) => r.json())
        .then((json) => { setMovies(json.data || []); setMoviesLoading(false); })
        .catch(() => setMoviesLoading(false));
    }
  }

  async function handleSaveProfile() {
    setSaving(true);
    try {
      const res = await fetch("/api/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: editDisplayName,
          username: editUsername,
          bio: editBio,
        }),
      });
      const json = await res.json();
      if (json.data) {
        setUser((prev) => prev ? { ...prev, ...json.data } : prev);
        setEditOpen(false);
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <Box maw={960} mx="auto">
        <Box style={{ height: 240, background: "var(--mantine-color-cineSphereDark-2)" }} />
        <Box px="md" style={{ marginTop: -60 }}>
          <Paper p="lg" radius="lg" style={{ background: "var(--mantine-color-cineSphereDark-1)" }}>
            <Stack gap="md">
              {[60, 80, 40].map((w, i) => (
                <Box key={i} style={{ height: 20, width: `${w}%`, borderRadius: 4, background: "var(--mantine-color-cineSphereDark-2)" }} />
              ))}
            </Stack>
          </Paper>
        </Box>
      </Box>
    );
  }

  if (!user) {
    return <Box ta="center" py="xl"><Text c="dimmed">Sign in to view your profile</Text></Box>;
  }

  const posterUrl = (path: string | null) =>
    path ? `https://image.tmdb.org/t/p/w185${path}` : null;

  return (
    <Box maw={960} mx="auto">
      <Box style={{ height: 240, overflow: "hidden", position: "relative" }}>
        {user.bannerUrl ? (
          <Image src={user.bannerUrl} alt="Profile banner" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <Box style={{ width: "100%", height: "100%", background: "linear-gradient(135deg, var(--mantine-color-cineSphereViolet-8), var(--mantine-color-cineSphereViolet-5))" }} />
        )}
        <Box style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, var(--mantine-color-body) 0%, transparent 60%)" }} />
      </Box>

      <Box px="md" style={{ marginTop: -60, position: "relative", zIndex: 1 }}>
        <Paper p="lg" radius="lg" style={{ background: "var(--mantine-color-cineSphereDark-1)" }}>
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
            <Avatar
              src={user.avatarUrl}
              alt={user.displayName}
              size={120}
              radius="xl"
              style={{ border: "4px solid var(--mantine-color-body)", marginTop: -80 }}
            />
            <div style={{ flex: 1, minWidth: 200 }}>
              <Group gap="xs" mb={4}>
                <Title order={2} style={{ fontFamily: "var(--font-display)" }}>
                  {user.displayName}
                </Title>
                {user.isCreator && <VerifiedBadge type="creator" />}
              </Group>
              <Text c="dimmed" size="sm">@{user.username}</Text>
              {user.bio && <Text mt="sm" size="sm">{user.bio}</Text>}

              {tasteSummary.summary && (
                <Text mt="sm" size="sm" c="dimmed" ta="center" fs="italic">
                  Top genres: {tasteSummary.summary}
                </Text>
              )}

              {favoriteGenres.length > 0 && (
                <Group gap="xs" mt="sm" justify="center">
                  {favoriteGenres.map((g) => (
                    <Badge key={g} variant="light" color="violet" size="sm">{g}</Badge>
                  ))}
                  <Button
                    size="compact-xs"
                    variant="subtle"
                    c="dimmed"
                    onClick={() => { setEditGenres([...favoriteGenres]); setGenresOpen(true); }}
                  >
                    <Edit3 size={12} />
                  </Button>
                </Group>
              )}

              <Group gap="lg" mt="sm">
                <Group gap={4}>
                  <Mail size={14} style={{ color: "var(--mantine-color-dimmed)" }} />
                  <Text size="xs" c="dimmed">{user.email}</Text>
                </Group>
                <Group gap={4}>
                  <CalendarDays size={14} style={{ color: "var(--mantine-color-dimmed)" }} />
                  <Text size="xs" c="dimmed">Joined {formatDate(user.createdAt)}</Text>
                </Group>
              </Group>
            </div>
            <Group gap="sm">
              <Button
                variant="gradient"
                gradient={{ from: "#7c3aed", to: "#ec4899", deg: 135 }}
                radius="xl"
                leftSection={<Settings size={16} />}
                onClick={() => setEditOpen(true)}
              >
                Edit Profile
              </Button>
            </Group>
          </div>

          <Group mt="md" grow>
            <StatCard icon={Edit3} label="Reviews" value={user.stats.reviewsCount} />
            <StatCard icon={Star} label="Watched" value={user.stats.watchedCount} />
            <StatCard icon={Bookmark} label="Saved" value={user.stats.moviesCount} />
            <StatCard icon={Users} label="Followers" value={user.stats.followersCount} />
            <StatCard icon={UserPlus} label="Following" value={user.stats.followingCount} />
          </Group>
        </Paper>

        {/* Currently Watching */}
        {user.stats.watchingCount > 0 && (
          <Box mb="lg">
            <Title order={4} mb="sm" style={{ fontFamily: "var(--font-display)" }}>
              Currently Watching
            </Title>
            <div style={{ display: "flex", gap: 12, overflowX: "auto", paddingBottom: 8 }}>
              {userMovies.filter((m) => m.status === "watching").map((m) => (
                <Paper key={m.id} radius="md" style={{ flexShrink: 0, width: 120, overflow: "hidden", background: "var(--mantine-color-cineSphereDark-2)" }}>
                  {m.movie.posterPath ? (
                    <img src={posterUrl(m.movie.posterPath)!} alt={m.movie.title} style={{ width: 120, height: 180, objectFit: "cover" }} />
                  ) : (
                    <Box style={{ width: 120, height: 180, background: "var(--mantine-color-cineSphereDark-3)" }} />
                  )}
                  <Box p={4}>
                    <Text size="xs" truncate>{m.movie.title}</Text>
                  </Box>
                </Paper>
              ))}
            </div>
          </Box>
        )}

        {/* Recently Watched */}
        {recentlyWatched.length > 0 && (
          <Box mb="lg">
            <Title order={4} mb="sm" style={{ fontFamily: "var(--font-display)" }}>
              Recently Watched
            </Title>
            <div style={{ display: "flex", gap: 12, overflowX: "auto", paddingBottom: 8 }}>
              {recentlyWatched.map((e) => (
                <Paper
                  key={e.id}
                  radius="md"
                  style={{ flexShrink: 0, width: 120, overflow: "hidden", background: "var(--mantine-color-cineSphereDark-2)", cursor: "pointer" }}
                  component="a"
                  href={`/movies/${e.movie.id}`}
                >
                  {e.movie.posterPath ? (
                    <img src={posterUrl(e.movie.posterPath)!} alt={e.movie.title} style={{ width: 120, height: 180, objectFit: "cover" }} />
                  ) : (
                    <Box style={{ width: 120, height: 180, background: "var(--mantine-color-cineSphereDark-3)" }} />
                  )}
                  <Box p={4}>
                    <Text size="xs" truncate>{e.movie.title}</Text>
                    <Text size="xs" c="dimmed">
                      {new Date(e.watchedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </Text>
                  </Box>
                </Paper>
              ))}
            </div>
          </Box>
        )}

        {/* Favorite People */}
        {favoritePeople.length > 0 && (
          <Box mb="lg">
            <Title order={4} mb="sm" style={{ fontFamily: "var(--font-display)" }}>
              Favorite People
            </Title>
            <div style={{ display: "flex", gap: 16, overflowX: "auto", paddingBottom: 8 }}>
              {favoritePeople.map((p) => (
                <Paper key={p.personId} radius="md" style={{ flexShrink: 0, textAlign: "center", background: "transparent" }}>
                  <Avatar
                    src={p.personImage ? `https://image.tmdb.org/t/p/w185${p.personImage}` : undefined}
                    alt={p.personName}
                    size={72}
                    radius="xl"
                  />
                  <Text size="xs" mt={4} maw={80} truncate>{p.personName}</Text>
                  <Text size="xs" c="dimmed">{p.role}</Text>
                </Paper>
              ))}
            </div>
          </Box>
        )}

        <Tabs defaultValue="reviews" mt="lg" onChange={(v) => v && loadTab(v)}>
          <Tabs.List grow mb="md">
            <Tabs.Tab value="reviews" leftSection={<Edit3 size={16} />}>Reviews</Tabs.Tab>
            <Tabs.Tab value="movies" leftSection={<Bookmark size={16} />}>Movies</Tabs.Tab>
            <Tabs.Tab value="catalog" leftSection={<Clapperboard size={16} />}>Catalog</Tabs.Tab>
            <Tabs.Tab value="likes" leftSection={<Heart size={16} />}>Likes</Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="reviews">
            {reviewsLoading ? (
              <GridSkeleton columns={1} count={3} />
            ) : reviews.length > 0 ? (
              <Stack gap="md">
                {reviews.map((r) => (
                  <Paper key={r.id} p="md" radius="md" style={{ background: "var(--mantine-color-cineSphereDark-2)" }}>
                    <div style={{ display: "flex", gap: 12 }}>
                      {r.movie.posterPath && (
                        <img src={posterUrl(r.movie.posterPath)!} alt={r.movie.title} style={{ width: 48, height: 72, borderRadius: 6, objectFit: "cover", flexShrink: 0 }} />
                      )}
                      <div style={{ flex: 1 }}>
                        <Text fw={600} size="sm">{r.movie.title}</Text>
                        <Group gap={4} mt={2}>
                          <Star size={14} fill="var(--mantine-color-yellow-5)" color="var(--mantine-color-yellow-5)" />
                          <Text size="sm">{r.rating}/5</Text>
                          <Text size="xs" c="dimmed">· {formatTimeAgo(r.createdAt)}</Text>
                        </Group>
                        <Text size="sm" mt={4} lineClamp={3}>{r.content}</Text>
                        <Group gap="xs" mt="xs">
                          <Heart size={14} style={{ color: "var(--mantine-color-dimmed)" }} />
                          <Text size="xs" c="dimmed">{r.likes}</Text>
                        </Group>
                      </div>
                    </div>
                  </Paper>
                ))}
              </Stack>
            ) : (
              <EmptyState icon={Edit3} title="No reviews yet" message="Reviews you write will appear here." actionLabel="Browse Movies" actionHref="/movies" />
            )}
          </Tabs.Panel>

          <Tabs.Panel value="movies">
            {favoriteMovies.length > 0 && (
              <Box mb="lg">
                <Title order={5} mb="sm" style={{ fontFamily: "var(--font-display)" }}>
                  Favorites
                </Title>
                <div style={{ display: "flex", gap: 12, overflowX: "auto", paddingBottom: 8 }}>
                  {favoriteMovies.map((fm) => (
                    <Paper
                      key={fm.movie.id}
                      radius="md"
                      style={{ flexShrink: 0, width: 120, overflow: "hidden", background: "var(--mantine-color-cineSphereDark-2)", cursor: "pointer" }}
                      component="a"
                      href={`/movies/${fm.movie.id}`}
                    >
                      {fm.movie.posterPath ? (
                        <img src={posterUrl(fm.movie.posterPath)!} alt={fm.movie.title} style={{ width: 120, height: 180, objectFit: "cover" }} />
                      ) : (
                        <Box style={{ width: 120, height: 180, background: "var(--mantine-color-cineSphereDark-3)" }} />
                      )}
                      <Box p={4}>
                        <Text size="xs" truncate>{fm.movie.title}</Text>
                      </Box>
                    </Paper>
                  ))}
                </div>
              </Box>
            )}
            <Tabs defaultValue={activeMovieTab} onChange={(v) => v && setActiveMovieTab(v)}>
              <Tabs.List mb="md">
                <Tabs.Tab value="watched">Watched ({user.stats.watchedCount})</Tabs.Tab>
                <Tabs.Tab value="watching">Watching ({user.stats.watchingCount})</Tabs.Tab>
                <Tabs.Tab value="plan_to_watch">Plan to Watch ({user.stats.planToWatchCount})</Tabs.Tab>
              </Tabs.List>

              {(["watched", "watching", "plan_to_watch"] as const).map((status) => (
                <Tabs.Panel key={status} value={status}>
                  {userMoviesLoading ? (
                    <GridSkeleton columns={4} count={8} />
                  ) : userMovies.filter((m) => m.status === status).length > 0 ? (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 16 }}>
                      {userMovies
                        .filter((m) => m.status === status)
                        .map((m) => (
                          <Paper key={m.id} radius="md" style={{ overflow: "hidden", background: "var(--mantine-color-cineSphereDark-2)" }}>
                            {m.movie.posterPath ? (
                              <img src={posterUrl(m.movie.posterPath)!} alt={m.movie.title} style={{ width: "100%", height: 240, objectFit: "cover" }} />
                            ) : (
                              <Box style={{ height: 240, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--mantine-color-cineSphereDark-3)" }}>
                                <Film size={32} style={{ opacity: 0.3 }} />
                              </Box>
                            )}
                            <Box p="xs">
                              <Text fw={500} size="sm" lineClamp={1}>{m.movie.title}</Text>
                              {m.rating && (
                                <Group gap={4} mt={2}>
                                  <Star size={14} fill="var(--mantine-color-yellow-5)" color="var(--mantine-color-yellow-5)" />
                                  <Text size="xs" c="dimmed">{m.rating}/5</Text>
                                </Group>
                              )}
                            </Box>
                          </Paper>
                        ))}
                    </div>
                  ) : (
                    <EmptyState
                      icon={Bookmark}
                      title={
                        status === "watched" ? "No watched movies yet"
                        : status === "watching" ? "Not watching anything"
                        : "No movies saved yet"
                      }
                      message="Movies you add will appear here."
                      actionLabel="Browse Movies"
                      actionHref="/movies"
                    />
                  )}
                </Tabs.Panel>
              ))}
            </Tabs>
          </Tabs.Panel>

          <Tabs.Panel value="catalog">
            {moviesLoading ? (
              <GridSkeleton columns={4} count={8} />
            ) : movies.length > 0 ? (
              <>
                <Box mb="md">
                  <Group gap="xs">
                    <Button
                      size="xs"
                      variant={!selectedGenre ? "gradient" : "light"}
                      gradient={{ from: "#7c3aed", to: "#ec4899", deg: 135 }}
                      radius="xl"
                      onClick={() => setSelectedGenre(null)}
                    >
                      All
                    </Button>
                    {Array.from(
                      new Map(
                        movies.flatMap((m) => m.movie.genres).map((g) => [g.id, g])
                      ).values()
                    ).map((genre) => (
                      <Button
                        key={genre.id}
                        size="xs"
                        variant={selectedGenre === String(genre.id) ? "gradient" : "light"}
                        gradient={{ from: "#7c3aed", to: "#ec4899", deg: 135 }}
                        radius="xl"
                        onClick={() => setSelectedGenre(String(genre.id))}
                      >
                        {genre.name}
                      </Button>
                    ))}
                  </Group>
                </Box>
                <SimpleGrid cols={{ base: 2, sm: 3, md: 4, lg: 5 }} spacing="md">
                  {movies
                    .filter((m) => !selectedGenre || m.movie.genres.some((g) => g.id === Number(selectedGenre)))
                    .map((m) => (
                      <Card
                        key={m.movie.id}
                        padding={0}
                        radius="md"
                        style={{ background: "var(--mantine-color-cineSphereDark-2)", overflow: "hidden" }}
                        component="a"
                        href={`/movies/${m.movie.id}`}
                      >
                        {m.movie.posterPath ? (
                          <img
                            src={`https://image.tmdb.org/t/p/w342${m.movie.posterPath}`}
                            alt={m.movie.title}
                            style={{ width: "100%", height: 240, objectFit: "cover" }}
                          />
                        ) : (
                          <Box style={{ height: 240, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--mantine-color-cineSphereDark-3)" }}>
                            <Film size={32} style={{ opacity: 0.3 }} />
                          </Box>
                        )}
                        <Box p="xs">
                          <Text fw={500} size="sm" lineClamp={1}>{m.movie.title}</Text>
                          <Group gap={4} mt={2}>
                            <Star size={14} fill="var(--mantine-color-yellow-5)" color="var(--mantine-color-yellow-5)" />
                            <Text size="xs" c="dimmed">{m.movie.voteAverage.toFixed(1)}</Text>
                          </Group>
                          <Group gap={4} mt={2}>
                            {m.status.reviewed && <Badge size="xs" variant="light" color="violet">Reviewed</Badge>}
                            {m.status.inWatchlist && <Badge size="xs" variant="light" color="blue">Watchlist</Badge>}
                            {m.status.diaried && <Badge size="xs" variant="light" color="green">Watched</Badge>}
                          </Group>
                        </Box>
                      </Card>
                    ))}
                </SimpleGrid>
              </>
            ) : (
              <EmptyState icon={Clapperboard} title="No movies yet" message="Interact with movies to see them here." actionLabel="Browse Movies" actionHref="/movies" />
            )}
          </Tabs.Panel>

          <Tabs.Panel value="likes">
            <EmptyState icon={Heart} title="No likes yet" message="Liked content will appear here." />
          </Tabs.Panel>
        </Tabs>
      </Box>

      <Modal
        opened={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Profile"
        radius="lg"
        centered
      >
        <Stack gap="md">
          <TextInput
            label="Display Name"
            value={editDisplayName}
            onChange={(e) => setEditDisplayName(e.currentTarget.value)}
          />
          <TextInput
            label="Username"
            value={editUsername}
            onChange={(e) => setEditUsername(e.currentTarget.value)}
          />
          <Textarea
            label="Bio"
            value={editBio}
            onChange={(e) => setEditBio(e.currentTarget.value)}
            minRows={3}
            autosize
          />
          <Button
            variant="light"
            color="violet"
            leftSection={<Star size={16} />}
            onClick={() => { setEditGenres([...favoriteGenres]); setGenresOpen(true); }}
            fullWidth
          >
            Edit Favorite Genres
          </Button>
          <Group justify="flex-end" mt="md">
            <Button variant="subtle" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button
              variant="gradient"
              gradient={{ from: "#7c3aed", to: "#ec4899", deg: 135 }}
              radius="xl"
              loading={saving}
              onClick={handleSaveProfile}
            >
              Save
            </Button>
          </Group>
        </Stack>
      </Modal>

      <Modal
        opened={genresOpen}
        onClose={() => setGenresOpen(false)}
        title="Choose Your Favorite Genres"
        radius="lg"
        centered
      >
        <Stack gap="md">
          <Box style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {GENRES.map((genre) => {
              const selected = editGenres.includes(genre.name);
              return (
                <Badge
                  key={genre.id}
                  variant={selected ? "filled" : "outline"}
                  color="violet"
                  size="lg"
                  style={{ cursor: "pointer", padding: "8px 14px" }}
                  onClick={() => {
                    setEditGenres((prev) =>
                      selected
                        ? prev.filter((g) => g !== genre.name)
                        : [...prev, genre.name],
                    );
                  }}
                >
                  {genre.name}
                </Badge>
              );
            })}
          </Box>
          <Button
            variant="gradient"
            gradient={{ from: "#7c3aed", to: "#ec4899", deg: 135 }}
            radius="xl"
            onClick={async () => {
              await fetch("/api/user/preferences/favorite_genres", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ value: editGenres }),
              });
              setFavoriteGenres(editGenres);
              setGenresOpen(false);
            }}
          >
            Save Genres
          </Button>
        </Stack>
      </Modal>
    </Box>
  );
}
