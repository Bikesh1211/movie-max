"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import {
  ActionIcon,
  Avatar,
  Badge,
  Box,
  Button,
  Group,
  Image,
  Menu,
  Modal,
  Paper,
  ScrollArea,
  Stack,
  Text,
  Textarea,
  Title,
} from "@mantine/core";
import { Bookmark, ChevronRight, Heart, PlayCircle, Send, Share2, Star } from "lucide-react";

import { tmdbImage } from "@/lib/tmdb/client";
import type { TMDBCastMember, TMDBMovie } from "@/lib/tmdb/types";

function formatRuntime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
}

function SkeletonBar({ width }: { width: number }) {
  return (
    <Box
      style={{
        height: 20,
        width: `${width}%`,
        borderRadius: 4,
        background: "var(--mantine-color-cineSphereDark-2)",
      }}
    />
  );
}

interface ReviewItem {
  id: string;
  content: string;
  rating: number;
  likes: number;
  createdAt: string;
  user: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string | null;
  };
}

export default function MovieDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [movie, setMovie] = useState<TMDBMovie | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const reviewRef = useRef<HTMLDivElement>(null);
  const [recommendOpen, setRecommendOpen] = useState(false);
  const [friends, setFriends] = useState<{ id: string; displayName: string; avatarUrl: string | null }[]>([]);
  const [recommending, setRecommending] = useState(false);
  const [userEntry, setUserEntry] = useState<{
    id: string;
    status: "plan_to_watch" | "watching" | "watched";
    rating: number | null;
  } | null>(null);

  const updateMovieStatus = async (
    status: "plan_to_watch" | "watching" | "watched",
  ) => {
    try {
      const res = await fetch("/api/user-movies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          movieId: Number(id),
          status,
          rating: userEntry?.rating || null,
        }),
      });
      const json = await res.json();
      if (json.data) setUserEntry(json.data);
    } catch {}
  };

  const removeMovieFromList = async () => {
    try {
      await fetch(`/api/user-movies/${id}`, { method: "DELETE" });
      setUserEntry(null);
    } catch {}
  };

  const openRecommend = async () => {
    setRecommendOpen(true);
    if (friends.length === 0) {
      try {
        const res = await fetch("/api/messages/friends");
        const json = await res.json();
        setFriends(json.data || []);
      } catch {}
    }
  };

  const sendRecommendation = async (friendId: string) => {
    setRecommending(true);
    try {
      await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipientId: friendId, movieId: Number(id) }),
      });
      setRecommendOpen(false);
      window.location.href = `/messages/${friendId}`;
    } catch {}
    setRecommending(false);
  };

  useEffect(() => {
    fetch(`/api/movies/${id}`)
      .then((r) => r.json())
      .then((json) => { setMovie(json.data); setLoading(false); })
      .catch(() => setLoading(false));
    fetch(`/api/reviews?movieId=${id}&limit=20`)
      .then((r) => r.json())
      .then((json) => { setReviews(json.data || []); setReviewsLoading(false); })
      .catch(() => setReviewsLoading(false));
    fetch(`/api/user-movies/${id}`)
      .then((r) => r.json())
      .then((json) => { if (json.data) setUserEntry(json.data); })
      .catch(() => {});
  }, [id]);

  async function handleSubmitReview() {
    if (!reviewText.trim() || !rating) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          movieId: Number(id),
          content: reviewText.trim(),
          rating,
        }),
      });
      if (res.ok) {
        setReviewText("");
        setRating(0);
        setReviewsLoading(true);
        fetch(`/api/reviews?movieId=${id}&limit=20`)
          .then((r) => r.json())
          .then((json) => { setReviews(json.data || []); setReviewsLoading(false); })
          .catch(() => setReviewsLoading(false));
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <Box>
        <Box style={{ height: "60vh", minHeight: 400, background: "var(--mantine-color-cineSphereDark-2)" }} />
        <Box maw={1280} mx="auto" px="md" py="xl">
          <Stack gap="md">
            {[60, 80, 40, 90, 50].map((w, i) => (
              <SkeletonBar key={i} width={w} />
            ))}
          </Stack>
        </Box>
      </Box>
    );
  }

  if (!movie) {
    return <Box ta="center" py="xl"><Text c="dimmed">Movie not found</Text></Box>;
  }

  const backdrop = tmdbImage.backdrop(movie.backdrop_path);
  const poster = tmdbImage.poster(movie.poster_path, "w342");
  const director = movie.credits?.crew?.find((c) => c.job === "Director");
  const cast = movie.credits?.cast?.slice(0, 8) ?? [];
  return (
    <Box>
      <Box
        style={{
          position: "relative",
          height: "60vh",
          minHeight: 400,
          maxHeight: 600,
          overflow: "hidden",
        }}
      >
        {backdrop ? (
          <Image src={backdrop} alt={movie.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <Box style={{ width: "100%", height: "100%", background: "var(--mantine-color-cineSphereDark-2)" }} />
        )}
        <Box
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to top, var(--mantine-color-body) 0%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0.2) 100%)",
          }}
        />

        <Box style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "24px 24px 32px" }}>
          <Box maw={1280} mx="auto">
            <div style={{ display: "flex", gap: 24, alignItems: "flex-end" }}>
              {poster && (
                <Box visibleFrom="sm" style={{ flexShrink: 0, width: 200, height: 300, borderRadius: 12, overflow: "hidden", boxShadow: "0 8px 30px rgba(0,0,0,0.6)" }}>
                  <Image src={poster} alt={movie.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </Box>
              )}

              <Box style={{ flex: 1 }}>
                <Title order={1} style={{ fontFamily: "var(--font-display)", fontSize: 42, lineHeight: 1.1 }}>
                  {movie.title}
                </Title>
                <Group gap="xs" mt="xs">
                  <Text size="sm">{movie.release_date?.slice(0, 4) || "—"}</Text>
                  <Text size="sm" c="dimmed">·</Text>
                  <Text size="sm">{movie.adult ? "R" : "PG-13"}</Text>
                  <Text size="sm" c="dimmed">·</Text>
                  <Text size="sm">{formatRuntime(movie.runtime)}</Text>
                </Group>

                <Group gap={4} mt="xs">
                  {movie.genres?.map((g) => (
                    <Badge key={g.id} variant="outline" radius="xl" size="sm" color="gray">
                      {g.name}
                    </Badge>
                  ))}
                </Group>

                {movie.tagline && (
                  <Text size="sm" c="dimmed" mt="xs" fs="italic">{movie.tagline}</Text>
                )}

                <Group mt="md" gap="md">
                  <Group gap={4}>
                    <Star size={20} fill="var(--mantine-color-yellow-5)" color="var(--mantine-color-yellow-5)" />
                    <Text fw={700} size="lg">{movie.vote_average?.toFixed(1)}</Text>
                    <Text size="sm" c="dimmed">/ 10</Text>
                  </Group>

                  <Button
                    component="a"
                    href={`https://movie4nerd.vercel.app/movie/${id}/watch`}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="gradient"
                    gradient={{ from: "#7c3aed", to: "#ec4899", deg: 135 }}
                    radius="xl"
                    leftSection={<PlayCircle size={16} />}
                  >
                    Watch Now
                  </Button>
                  <Menu shadow="md" width={200}>
                    <Menu.Target>
                      <Button
                        variant={userEntry ? "filled" : "gradient"}
                        gradient={!userEntry ? { from: "#7c3aed", to: "#ec4899", deg: 135 } : undefined}
                        color={userEntry ? "violet" : undefined}
                        radius="xl"
                        leftSection={<Bookmark size={16} />}
                      >
                        {userEntry
                          ? userEntry.status === "plan_to_watch"
                            ? "Plan to Watch"
                            : userEntry.status === "watching"
                              ? "Watching"
                              : "Watched"
                          : "Save"}
                      </Button>
                    </Menu.Target>
                    <Menu.Dropdown>
                      <Menu.Item
                        leftSection={<Bookmark size={16} />}
                        onClick={() => updateMovieStatus("plan_to_watch")}
                        color={userEntry?.status === "plan_to_watch" ? "violet" : undefined}
                      >
                        Plan to Watch
                      </Menu.Item>
                      <Menu.Item
                        leftSection={<PlayCircle size={16} />}
                        onClick={() => updateMovieStatus("watching")}
                        color={userEntry?.status === "watching" ? "violet" : undefined}
                      >
                        Watching
                      </Menu.Item>
                      <Menu.Item
                        leftSection={<Star size={16} />}
                        onClick={() => updateMovieStatus("watched")}
                        color={userEntry?.status === "watched" ? "violet" : undefined}
                      >
                        Watched
                      </Menu.Item>
                      {userEntry && (
                        <>
                          <Menu.Divider />
                          <Menu.Item color="red" onClick={removeMovieFromList}>
                            Remove
                          </Menu.Item>
                        </>
                      )}
                    </Menu.Dropdown>
                  </Menu>
                  <Button variant="outline" radius="xl" leftSection={<Star size={16} />}>Rate</Button>
                  <Button variant="subtle" radius="xl" leftSection={<Send size={16} />} onClick={openRecommend}>Recommend</Button>
                  <Button variant="subtle" radius="xl" leftSection={<Share2 size={16} />}>Share</Button>
                </Group>
              </Box>
            </div>
          </Box>
        </Box>
      </Box>

      <Box maw={1280} mx="auto" px="md" py="xl">
        <Stack>
          <Box mb="xl">
            <Text fw={600} size="lg" mb="sm">Synopsis</Text>
            <Text c="dimmed" style={{ lineHeight: 1.7 }}>
              {movie.overview || "No overview available."}
            </Text>
            {director && (
              <Text size="sm" c="cineSphereViolet" mt="xs" style={{ cursor: "pointer" }}>
                Directed by {director.name}
              </Text>
            )}
          </Box>

          {cast.length > 0 && (
            <Box mb="xl">
              <Group justify="space-between" mb="sm">
                <Text fw={600} size="lg">Cast</Text>
                <Text size="sm" c="dimmed" style={{ cursor: "pointer" }}>
                  Full Cast & Crew <ChevronRight size={14} />
                </Text>
              </Group>
              <ScrollArea>
                <Group gap="md" wrap="nowrap">
                  {cast.map((actor: TMDBCastMember) => (
                    <Box key={actor.id} ta="center" style={{ minWidth: 80 }}>
                      <Image src={tmdbImage.profile(actor.profile_path) ?? ""} alt={actor.name} w={72} h={72} radius="xl" style={{ objectFit: "cover", margin: "0 auto" }} />
                      <Text size="xs" fw={500} mt={4} lineClamp={1}>{actor.name}</Text>
                      <Text size="xs" c="dimmed" lineClamp={1}>{actor.character}</Text>
                    </Box>
                  ))}
                </Group>
              </ScrollArea>
            </Box>
          )}

          <Box mb="xl">
            <Text fw={600} size="lg" mb="sm">Details</Text>
            <Box style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <Box>
                <Text size="sm" c="dimmed">Original Language</Text>
                <Text size="sm">{movie.original_language?.toUpperCase()}</Text>
              </Box>
              <Box>
                <Text size="sm" c="dimmed">Status</Text>
                <Text size="sm">{movie.status}</Text>
              </Box>
            </Box>
          </Box>

          <Box ref={reviewRef}>
            <Group justify="space-between" mb="md">
              <Text fw={600} size="lg">Reviews</Text>
              <Text size="sm" c="dimmed">{reviews.length} {reviews.length === 1 ? "review" : "reviews"}</Text>
            </Group>

            {reviews.length > 0 ? (
              <Stack gap="md" mb="xl">
                {reviews.map((r) => {
                  const timeAgo = formatTimeAgo(r.createdAt);
                  return (
                    <Paper key={r.id} p="md" radius="md" style={{ background: "var(--mantine-color-cineSphereDark-2)" }}>
                      <Group gap="sm" mb="xs">
                        <Avatar src={r.user.avatarUrl} alt={r.user.displayName} size={32} radius="xl" />
                        <div style={{ flex: 1 }}>
                          <Text fw={500} size="sm">{r.user.displayName}</Text>
                          <Text size="xs" c="dimmed">@{r.user.username} · {timeAgo}</Text>
                        </div>
                        <Group gap={2}>
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star key={s} size={14} fill={s <= r.rating ? "var(--mantine-color-yellow-5)" : "none"} color="var(--mantine-color-yellow-5)" />
                          ))}
                        </Group>
                      </Group>
                      <Text size="sm" style={{ lineHeight: 1.6 }}>{r.content}</Text>
                      <Group gap="xs" mt="sm">
                        <Heart size={14} style={{ color: "var(--mantine-color-dimmed)" }} />
                        <Text size="xs" c="dimmed">{r.likes}</Text>
                      </Group>
                    </Paper>
                  );
                })}
              </Stack>
            ) : reviewsLoading ? (
              <Stack gap="md" mb="xl">
                {[1, 2].map((i) => (
                  <Paper key={i} p="md" radius="md" style={{ background: "var(--mantine-color-cineSphereDark-2)" }}>
                    <Stack gap="sm">
                      <Group gap="sm">
                        <Box style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--mantine-color-cineSphereDark-3)" }} />
                        <Box style={{ flex: 1, height: 14, borderRadius: 4, background: "var(--mantine-color-cineSphereDark-3)" }} />
                      </Group>
                      <Box style={{ height: 60, borderRadius: 4, background: "var(--mantine-color-cineSphereDark-3)" }} />
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            ) : (
              <Text size="sm" c="dimmed" mb="xl">No reviews yet. Be the first to share your thoughts!</Text>
            )}

            <Paper p="md" radius="md" style={{ background: "var(--mantine-color-cineSphereDark-2)" }}>
              <Text fw={600} size="sm" mb="sm">Write a Review</Text>
              <Group gap={4} mb="sm">
                {[1, 2, 3, 4, 5].map((s) => (
                  <ActionIcon
                    key={s}
                    variant="subtle"
                    size="lg"
                    color="yellow"
                    style={{ cursor: "pointer" }}
                    onMouseEnter={() => setHoverRating(s)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(s === rating ? 0 : s)}
                  >
                    <Star
                      size={22}
                      fill={s <= (hoverRating || rating) ? "var(--mantine-color-yellow-5)" : "none"}
                      color="var(--mantine-color-yellow-5)"
                    />
                  </ActionIcon>
                ))}
                {rating > 0 && (
                  <Text size="xs" c="dimmed" ml="xs">
                    {["", "Awful", "Bad", "Okay", "Good", "Great"][rating]}
                  </Text>
                )}
              </Group>
              <Textarea
                placeholder="Share your thoughts on this movie..."
                minRows={3}
                autosize
                value={reviewText}
                onChange={(e) => setReviewText(e.currentTarget.value)}
                mb="sm"
              />
              <Group justify="flex-end">
                <Button
                  variant="gradient"
                  gradient={{ from: "#7c3aed", to: "#ec4899", deg: 135 }}
                  radius="xl"
                  size="sm"
                  loading={submitting}
                  disabled={!reviewText.trim() || !rating}
                  onClick={handleSubmitReview}
                >
                  Post Review
                </Button>
              </Group>
            </Paper>
          </Box>
        </Stack>
      </Box>

      <Modal
        opened={recommendOpen}
        onClose={() => setRecommendOpen(false)}
        title="Recommend to a friend"
        centered
      >
        {friends.length === 0 ? (
          <Text c="dimmed" ta="center" py="md">You're not following anyone yet.</Text>
        ) : (
          <Stack gap="xs">
            {friends.map((friend) => (
              <Paper
                key={friend.id}
                p="sm"
                radius="md"
                style={{ cursor: "pointer", background: "var(--mantine-color-gray-8)" }}
                onClick={() => sendRecommendation(friend.id)}
              >
                <Group gap="sm">
                  <Avatar src={friend.avatarUrl} size="sm" radius="xl" color="violet">
                    {friend.displayName.charAt(0)}
                  </Avatar>
                  <Text size="sm">{friend.displayName}</Text>
                </Group>
              </Paper>
            ))}
          </Stack>
        )}
      </Modal>
    </Box>
  );
}

function formatTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}
