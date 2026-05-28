"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { ActionIcon, Avatar, Box, Text, Image, Card, Stack, Group, Loader } from "@mantine/core";
import { Heart, MessageCircle, Share2, Clock, Star } from "lucide-react";

interface ReviewData {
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
  movie: {
    id: string;
    title: string;
    posterPath: string | null;
    trailerKey: string | null;
    trailerName: string | null;
  };
}

interface MovieReviewGroup {
  movie: ReviewData["movie"];
  reviews: ReviewData[];
}

function formatTimeAgo(date: string): string {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}

export function ReviewsFeedTab() {
  const [groups, setGroups] = useState<MovieReviewGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const fetchingRef = useRef(false);

  const fetchReviews = useCallback(async (reset = false) => {
    if (fetchingRef.current) return;
    fetchingRef.current = true;

    try {
      const params = new URLSearchParams({
        limit: "30",
        offset: reset ? "0" : String(offsetRef.current),
      });
      const res = await fetch(`/api/reviews?${params}`);
      const json = await res.json();
      const data: ReviewData[] = json.data || [];

      if (reset) {
        offsetRef.current = data.length;
      } else {
        offsetRef.current += data.length;
      }
      setHasMore(json.hasMore ?? data.length >= 30);

      // Group by movie
      const map = new Map<string, MovieReviewGroup>();
      const allItems = reset ? data : [...data];
      const prev = reset ? [] : groups;
      const existingMovieIds = new Set(prev.map((g) => g.movie.id));

      for (const review of allItems) {
        const key = review.movie.id;
        if (map.has(key)) {
          map.get(key)!.reviews.push(review);
        } else {
          map.set(key, { movie: review.movie, reviews: [review] });
        }
      }

      // Merge with existing groups on pagination
      if (reset) {
        setGroups(Array.from(map.values()));
      } else {
        const newGroups = [...prev];
        for (const [key, val] of map) {
          if (existingMovieIds.has(key)) {
            const idx = newGroups.findIndex((g) => g.movie.id === key);
            if (idx >= 0) {
              const existingUserIds = new Set(newGroups[idx].reviews.map((r) => r.user.id));
              for (const r of val.reviews) {
                if (!existingUserIds.has(r.user.id)) {
                  newGroups[idx].reviews.push(r);
                }
              }
            }
          } else {
            newGroups.push(val);
          }
        }
        setGroups(newGroups);
      }
    } catch {
      // fail silently
    } finally {
      setLoading(false);
      setLoadingMore(false);
      fetchingRef.current = false;
    }
  }, []);

  useEffect(() => {
    fetchReviews(true);
  }, [fetchReviews]);

  // Infinite scroll
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || loadingMore) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasMore && !fetchingRef.current) {
          setLoadingMore(true);
          fetchReviews();
        }
      },
      { rootMargin: "400px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, fetchReviews]);

  if (loading) {
    return (
      <Box style={{ display: "flex", justifyContent: "center", padding: 48 }}>
        <Loader color="violet" />
      </Box>
    );
  }

  if (groups.length === 0) {
    return (
      <Box style={{ textAlign: "center", padding: 48 }}>
        <Text c="dimmed" size="lg">No reviews yet. Be the first!</Text>
      </Box>
    );
  }

  return (
    <Box maw={640} mx="auto" py="md">
      <Stack gap="lg" px="md">
        {groups.map((group) => (
          <Card key={group.movie.id} padding="md" radius="lg" withBorder>
            {/* Movie header */}
            <Group gap="md" wrap="nowrap" mb="sm">
              {group.movie.posterPath && (
                <Image
                  src={`https://image.tmdb.org/t/p/w92${group.movie.posterPath}`}
                  alt={group.movie.title}
                  w={48}
                  h={72}
                  radius={6}
                  fit="cover"
                  style={{ flexShrink: 0 }}
                />
              )}
              <Box>
                <Text fw={700} size="lg">{group.movie.title}</Text>
                <Text size="xs" c="dimmed">{group.reviews.length} review{group.reviews.length > 1 ? "s" : ""}</Text>
              </Box>
            </Group>

            {/* Reviews list */}
            <Stack gap="md">
              {group.reviews.map((review) => (
                <Box
                  key={review.id}
                  style={{
                    padding: 12,
                    borderRadius: 12,
                    background: "var(--mantine-color-cineSphereDark-1)",
                  }}
                >
                  <Group justify="space-between" align="flex-start" wrap="nowrap" mb={6}>
                    <Group gap="sm" wrap="nowrap">
                      <Avatar src={review.user.avatarUrl} size="sm" radius="xl" />
                      <Box>
                        <Text size="sm" fw={600}>{review.user.displayName}</Text>
                        <Text size="xs" c="dimmed">@{review.user.username}</Text>
                      </Box>
                    </Group>
                    <Group gap={4} wrap="nowrap" style={{ flexShrink: 0 }}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={14}
                          fill={i < review.rating ? "#f59f00" : "none"}
                          color={i < review.rating ? "#f59f00" : "var(--mantine-color-gray-6)"}
                        />
                      ))}
                    </Group>
                  </Group>

                  {review.content && (
                    <Text size="sm" c="dimmed" style={{ marginLeft: 40 }}>
                      {review.content}
                    </Text>
                  )}

                  <Group gap="md" mt={8} style={{ marginLeft: 40 }}>
                    <Group gap={4}>
                      <ActionIcon variant="subtle" color="gray" size="sm">
                        <Heart size={14} />
                      </ActionIcon>
                      <Text size="xs" c="dimmed">{review.likes}</Text>
                    </Group>
                    <Group gap={4}>
                      <ActionIcon variant="subtle" color="gray" size="sm">
                        <MessageCircle size={14} />
                      </ActionIcon>
                    </Group>
                    <Group gap={4}>
                      <ActionIcon variant="subtle" color="gray" size="sm">
                        <Share2 size={14} />
                      </ActionIcon>
                    </Group>
                    <Text size="xs" c="dimmed" style={{ marginLeft: "auto" }}>
                      <Clock size={10} style={{ display: "inline", verticalAlign: "middle", marginRight: 4 }} />
                      {formatTimeAgo(review.createdAt)}
                    </Text>
                  </Group>
                </Box>
              ))}
            </Stack>
          </Card>
        ))}

        <div ref={sentinelRef} style={{ height: 1 }} />

        {loadingMore && (
          <Box style={{ display: "flex", justifyContent: "center", padding: 24 }}>
            <Loader size="sm" color="violet" />
          </Box>
        )}
      </Stack>
    </Box>
  );
}
