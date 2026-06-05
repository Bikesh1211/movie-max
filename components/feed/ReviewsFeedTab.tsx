"use client";

import { useEffect, useRef, useMemo } from "react";
import { ActionIcon, Avatar, Box, Text, Image, Card, Stack, Group, Loader } from "@mantine/core";
import { Heart, MessageCircle, Share2, Clock, Star } from "lucide-react";
import { useReviewsFeed } from "@/lib/queries/reviews";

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
  const {
    data: reviewsRaw,
    isLoading: loading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useReviewsFeed(30);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const groups = useMemo(() => {
    const reviews = (reviewsRaw ?? []) as ReviewData[];
    const map = new Map<string, MovieReviewGroup>();
    for (const review of reviews) {
      const key = review.movie.id;
      if (map.has(key)) {
        map.get(key)!.reviews.push(review);
      } else {
        map.set(key, { movie: review.movie, reviews: [review] });
      }
    }
    return Array.from(map.values());
  }, [reviewsRaw]);

  useEffect(() => {
    if (!sentinelRef.current || !hasNextPage || isFetchingNextPage) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) fetchNextPage();
      },
      { rootMargin: "400px" },
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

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
                          fill={i < review.rating ? "#F59E0B" : "none"}
                          color={i < review.rating ? "#F59E0B" : "var(--mantine-color-gray-6)"}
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

        {isFetchingNextPage && (
          <Box style={{ display: "flex", justifyContent: "center", padding: 24 }}>
            <Loader size="sm" color="violet" />
          </Box>
        )}
      </Stack>
    </Box>
  );
}
