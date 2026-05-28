"use client";

import { useState, useEffect, useRef } from "react";
import {
  Box,
  Text,
  Image,
  Loader,
  Paper,
  Group,
  Stack,
  ActionIcon,
  Tooltip,
  Anchor,
  Avatar,
  Badge,
} from "@mantine/core";
import {
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  Star,
  MessageSquare,
  UserPlus,
  TrendingUp as TrendingIcon,
  Clock,
  Film,
  Users,
  Flame,
} from "lucide-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

const IMG_BASE = "https://image.tmdb.org/t/p";

interface PopularMovieItem {
  id: number;
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string;
  voteAverage: number;
  eventCount: number;
}

interface ActivityItem {
  id: string;
  type: string;
  createdAt: string;
  metadata: Record<string, unknown>;
  user: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string | null;
  };
}

interface TrendingReviewItem {
  id: string;
  content: string;
  rating: number;
  likes: number;
  createdAt: string;
  userId: string;
  userName: string;
  userDisplayName: string;
  userAvatarUrl: string | null;
  movieId: number;
  movieTitle: string;
  moviePoster: string | null;
  movieBackdrop: string | null;
}

interface MovieItem {
  id: number;
  title: string;
  posterPath: string | null;
  releaseDate: string;
  voteAverage: number;
}

interface DiaryMovieItem {
  movieId: number;
  movieTitle: string;
  moviePoster: string | null;
  movieReleaseDate: string;
  diaryRating: number | null;
  diaryWatchedAt: string;
}

interface SectionsData {
  trendingReviews: TrendingReviewItem[];
  popularRightNow: PopularMovieItem[];
  continueWatching: DiaryMovieItem[];
  becauseYouWatched: MovieItem[];
  trendingAmongFriends: MovieItem[];
}

const ACTIVITY_LABELS: Record<string, string> = {
  review: "reviewed",
  watchlist_add: "added to watchlist",
  rating: "rated",
  post: "created a post",
  follow: "followed",
  like_review: "liked a review",
  like_post: "liked a post",
  comment: "commented on",
};

const SECTION_ICONS: Record<string, React.ReactNode> = {
  popularRightNow: <Flame size={18} />,
  trendingReviews: <TrendingIcon size={18} />,
  continueWatching: <Clock size={18} />,
  becauseYouWatched: <Film size={18} />,
  trendingAmongFriends: <Users size={18} />,
};

function SectionHeader({
  icon,
  title,
  href,
}: {
  icon: React.ReactNode;
  title: string;
  href?: string;
}) {
  return (
    <Group justify="space-between" align="center" px="md" pt="md" pb={4}>
      <Group gap={6} align="center">
        <Box c="violet">{icon}</Box>
        <Text size="md" fw={700} c="white">
          {title}
        </Text>
      </Group>
      {href && (
        <Anchor component={Link} href={href} size="xs" c="violet" fw={500}>
          View all
        </Anchor>
      )}
    </Group>
  );
}

function MovieCard({ movie, size = "md" }: { movie: MovieItem; size?: "sm" | "md" }) {
  const w = size === "sm" ? 80 : 110;
  const h = size === "sm" ? 120 : 165;
  return (
    <Anchor
      component={Link}
      href={`/movies/${movie.id}`}
      underline="never"
      style={{ flexShrink: 0 }}
    >
      <Paper
        radius="md"
        style={{
          width: w,
          overflow: "hidden",
          background: "rgba(255,255,255,0.04)",
          border: "1px solid var(--mantine-color-default-border)",
        }}
      >
        <Box style={{ position: "relative" }}>
          <Image
            src={
              movie.posterPath
                ? `${IMG_BASE}/w185${movie.posterPath}`
                : "/placeholder-poster.svg"
            }
            alt={movie.title}
            w={w}
            h={h}
            fit="cover"
            fallbackSrc="/placeholder-poster.svg"
          />
          {movie.voteAverage > 0 && (
            <Badge
              size="xs"
              color="yellow"
              variant="filled"
              style={{
                position: "absolute",
                top: 4,
                right: 4,
                pointerEvents: "none",
              }}
            >
              {movie.voteAverage.toFixed(1)}
            </Badge>
          )}
        </Box>
        <Text
          size="xs"
          c="gray.4"
          fw={500}
          px={6}
          pb={6}
          pt={4}
          lineClamp={2}
          ta="center"
        >
          {movie.title}
        </Text>
      </Paper>
    </Anchor>
  );
}

function DiaryMovieCard({ item }: { item: DiaryMovieItem }) {
  const w = 100;
  const h = 150;
  return (
    <Anchor
      component={Link}
      href={`/movies/${item.movieId}`}
      underline="never"
      style={{ flexShrink: 0 }}
    >
      <Paper
        radius="md"
        style={{
          width: w,
          overflow: "hidden",
          background: "rgba(255,255,255,0.04)",
          border: "1px solid var(--mantine-color-default-border)",
        }}
      >
        <Box style={{ position: "relative" }}>
          <Image
            src={
              item.moviePoster
                ? `${IMG_BASE}/w185${item.moviePoster}`
                : "/placeholder-poster.svg"
            }
            alt={item.movieTitle}
            w={w}
            h={h}
            fit="cover"
            fallbackSrc="/placeholder-poster.svg"
          />
          {item.diaryRating && (
            <Badge
              size="xs"
              color="yellow"
              variant="filled"
              style={{
                position: "absolute",
                top: 4,
                right: 4,
                pointerEvents: "none",
              }}
            >
              {item.diaryRating}/5
            </Badge>
          )}
        </Box>
        <Text
          size="xs"
          c="gray.4"
          fw={500}
          px={6}
          pb={6}
          pt={4}
          lineClamp={2}
          ta="center"
        >
          {item.movieTitle}
        </Text>
      </Paper>
    </Anchor>
  );
}

function TrendingReviewCard({ item }: { item: TrendingReviewItem }) {
  const backdrop = item.movieBackdrop
    ? `${IMG_BASE}/w500${item.movieBackdrop}`
    : null;
  const poster = item.moviePoster
    ? `${IMG_BASE}/w92${item.moviePoster}`
    : null;

  return (
    <Anchor
      component={Link}
      href={`/movies/${item.movieId}`}
      underline="never"
      style={{ flexShrink: 0 }}
    >
      <Paper
        radius="lg"
        style={{
          width: 280,
          height: 180,
          overflow: "hidden",
          position: "relative",
          background: "var(--mantine-color-cineSphereDark-3)",
          border: "1px solid var(--mantine-color-default-border)",
        }}
      >
        {backdrop && (
          <Image
            src={backdrop}
            alt=""
            w={280}
            h={180}
            fit="cover"
            style={{ position: "absolute", inset: 0 }}
          />
        )}
        <Box
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.3) 60%, rgba(0,0,0,0.1) 100%)",
          }}
        />
        <Box
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            padding: 12,
          }}
        >
          <Group gap={2} mb={4}>
            {Array.from({ length: 5 }, (_, i) => (
              <Star
                key={i}
                size={12}
                fill={i < item.rating ? "var(--mantine-color-yellow-6)" : "none"}
                color={i < item.rating ? "var(--mantine-color-yellow-6)" : "var(--mantine-color-gray-6)"}
              />
            ))}
          </Group>
          <Text
            size="xs"
            c="gray.3"
            lineClamp={2}
            mb={6}
            style={{ lineHeight: 1.4 }}
          >
            &ldquo;{item.content.slice(0, 120)}{item.content.length > 120 ? "&hellip;" : ""}&rdquo;
          </Text>
          <Group gap={6} align="center">
            <Avatar
              src={item.userAvatarUrl}
              alt={item.userDisplayName}
              size={18}
              radius="xl"
              color="violet"
            >
              {item.userDisplayName.charAt(0)}
            </Avatar>
            <Text size="xs" c="gray.4" fw={500}>
              {item.userDisplayName}
            </Text>
            <Group gap={2} ml="auto" align="center">
              <Heart size={10} fill="var(--mantine-color-red-6)" color="var(--mantine-color-red-6)" />
              <Text size="xs" c="gray.4">
                {item.likes}
              </Text>
            </Group>
          </Group>
        </Box>
      </Paper>
    </Anchor>
  );
}

function PopularRightNowCard({
  item,
  rank,
}: {
  item: PopularMovieItem;
  rank: number;
}) {
  const rankColors = ["#ffd700", "#c0c0c0", "#cd7f32", "transparent", "transparent"];
  const rankColor = rankColors[rank - 1];

  return (
    <Anchor
      component={Link}
      href={`/movies/${item.id}`}
      underline="never"
      style={{ display: "block" }}
    >
      <Paper
        p="sm"
        radius="lg"
        style={{
          background: "var(--mantine-color-cineSphereDark-1)",
          border: "1px solid var(--mantine-color-default-border)",
        }}
      >
        <Group gap="sm" align="center" wrap="nowrap">
          <Box
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: rank <= 3
                ? `linear-gradient(135deg, ${rankColor}, rgba(255,255,255,0.1))`
                : "rgba(255,255,255,0.06)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              fontWeight: 700,
              fontSize: rank <= 3 ? 15 : 13,
              color: rank <= 3 ? "#000" : "var(--mantine-color-gray-5)",
            }}
          >
            {rank}
          </Box>
          <Image
            src={
              item.posterPath
                ? `${IMG_BASE}/w92${item.posterPath}`
                : "/placeholder-poster.svg"
            }
            alt={item.title}
            w={36}
            h={54}
            radius="sm"
            fit="cover"
            style={{ flexShrink: 0 }}
            fallbackSrc="/placeholder-poster.svg"
          />
          <Box style={{ flex: 1, minWidth: 0 }}>
            <Text size="sm" fw={600} c="white" lineClamp={1}>
              {item.title}
            </Text>
            <Group gap={4} mt={2} align="center">
              <Flame
                size={12}
                fill="var(--mantine-color-orange-6)"
                color="var(--mantine-color-orange-6)"
              />
              <Text size="xs" c="orange.5" fw={600}>
                {item.eventCount} {item.eventCount === 1 ? "activity" : "activities"}
              </Text>
            </Group>
          </Box>
        </Group>
      </Paper>
    </Anchor>
  );
}

function HorizontalScroll({ children }: { children: React.ReactNode }) {
  return (
    <Box
      style={{
        display: "flex",
        gap: 10,
        overflowX: "auto",
        scrollbarWidth: "none",
        msOverflowStyle: "none",
        WebkitOverflowScrolling: "touch",
        padding: "4px 16px 16px",
      }}
      px="md"
      pb="md"
    >
      {children}
    </Box>
  );
}

function ActivityCard({ item }: { item: ActivityItem }) {
  const meta = item.metadata;
  const movieTitle = meta.movieTitle as string | undefined;
  const moviePoster = meta.moviePoster as string | undefined;
  const movieId = meta.movieId as number | undefined;
  const rating = meta.rating as number | undefined;
  const reviewPreview = meta.reviewPreview as string | undefined;
  const targetUsername = meta.targetUsername as string | undefined;
  const targetDisplayName = meta.targetDisplayName as string | undefined;
  const postTitle = meta.postTitle as string | undefined;

  return (
    <Paper
      p="md"
      radius="lg"
      style={{
        background: "var(--mantine-color-cineSphereDark-1)",
        border: "1px solid var(--mantine-color-default-border)",
      }}
    >
      <Group gap="sm" align="flex-start" wrap="nowrap">
        <Anchor
          component={Link}
          href={`/profile?user=${item.user.username}`}
          underline="never"
        >
          <Avatar
            src={item.user.avatarUrl}
            alt={item.user.displayName}
            radius="xl"
            size={40}
            color="violet"
          >
            {item.user.displayName.charAt(0)}
          </Avatar>
        </Anchor>

        <Box style={{ flex: 1, minWidth: 0 }}>
          <Group gap={4} align="center" wrap="wrap">
            <Anchor
              component={Link}
              href={`/profile?user=${item.user.username}`}
              underline="never"
              fw={600}
              size="sm"
              c="white"
            >
              {item.user.displayName}
            </Anchor>
            <Text size="sm" c="dimmed" span>
              {ACTIVITY_LABELS[item.type] || "did something"}
            </Text>
            {targetDisplayName && (
              <Anchor
                component={Link}
                href={`/profile?user=${targetUsername}`}
                underline="never"
                size="sm"
                c="violet"
                fw={500}
              >
                {targetDisplayName}
              </Anchor>
            )}
          </Group>

          <Text size="xs" c="dimmed" mt={2}>
            {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
          </Text>

          {movieTitle && (
            <Group gap="sm" mt="sm" align="flex-start" wrap="nowrap">
              {moviePoster && (
                <Anchor
                  component={Link}
                  href={`/movies/${movieId}`}
                  underline="never"
                  style={{ flexShrink: 0 }}
                >
                  <Image
                    src={`${IMG_BASE}/w92${moviePoster}`}
                    alt={movieTitle}
                    w={48}
                    h={72}
                    radius="md"
                    fit="cover"
                    style={{
                      background: "rgba(255,255,255,0.06)",
                      display: "block",
                    }}
                  />
                </Anchor>
              )}
              <Box style={{ flex: 1, minWidth: 0 }}>
                <Anchor
                  component={Link}
                  href={`/movies/${movieId}`}
                  underline="never"
                  fw={600}
                  size="sm"
                  c="white"
                >
                  {movieTitle}
                </Anchor>
                {rating && (
                  <Group gap={2} mt={4}>
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star
                        key={i}
                        size={14}
                        fill={i < rating ? "var(--mantine-color-yellow-6)" : "none"}
                        color={i < rating ? "var(--mantine-color-yellow-6)" : "var(--mantine-color-gray-6)"}
                      />
                    ))}
                  </Group>
                )}
                {reviewPreview && (
                  <Text size="xs" c="gray.4" lineClamp={3} mt={4} style={{ lineHeight: 1.5 }}>
                    {reviewPreview}
                  </Text>
                )}
                {postTitle && (
                  <Text size="xs" c="gray.4" mt={4} fw={500}>
                    {postTitle}
                  </Text>
                )}
              </Box>
            </Group>
          )}

          <Group gap="xs" mt="sm">
            <Tooltip label="Like" withArrow>
              <ActionIcon variant="subtle" size="sm" c="gray.5">
                <Heart size={16} />
              </ActionIcon>
            </Tooltip>
            <Tooltip label="Comment" withArrow>
              <ActionIcon variant="subtle" size="sm" c="gray.5">
                <MessageCircle size={16} />
              </ActionIcon>
            </Tooltip>
            <Tooltip label="Share" withArrow>
              <ActionIcon variant="subtle" size="sm" c="gray.5">
                <Share2 size={16} />
              </ActionIcon>
            </Tooltip>
            <Tooltip label="Save" withArrow>
              <ActionIcon variant="subtle" size="sm" c="gray.5">
                <Bookmark size={16} />
              </ActionIcon>
            </Tooltip>
          </Group>
        </Box>
      </Group>
    </Paper>
  );
}

function SectionSkeleton() {
  return (
    <Box px="md" py="sm">
      <Box
        style={{ height: 20, width: "40%", borderRadius: 4, background: "rgba(255,255,255,0.06)" }}
      />
      <Box mt="sm" style={{ display: "flex", gap: 10 }}>
        {Array.from({ length: 4 }, (_, i) => (
          <Box
            key={i}
            style={{
              width: 100,
              height: 150,
              borderRadius: 12,
              background: "rgba(255,255,255,0.04)",
              flexShrink: 0,
            }}
          />
        ))}
      </Box>
    </Box>
  );
}

function RankListSkeleton() {
  return (
    <Box px="md" py="sm">
      <Box
        style={{ height: 20, width: "40%", borderRadius: 4, background: "rgba(255,255,255,0.06)", mb: 10 }}
      />
      {Array.from({ length: 5 }, (_, i) => (
        <Box
          key={i}
          mb={8}
          style={{
            height: 64,
            borderRadius: 12,
            background: "rgba(255,255,255,0.04)",
          }}
        />
      ))}
    </Box>
  );
}

export function HomeFeedTab() {
  const [sections, setSections] = useState<SectionsData | null>(null);
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [offset, setOffset] = useState(0);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch("/api/feed/home?limit=20").then((r) => r.json()),
      fetch("/api/feed/sections")
        .then((r) => r.json())
        .catch(() => ({ data: null })),
    ])
      .then(([feedJson, sectionsJson]) => {
        setItems(feedJson.data || []);
        setHasMore(feedJson.meta?.hasMore ?? false);
        setOffset(feedJson.meta?.offset ?? 20);
        if (sectionsJson.data) {
          setSections(sectionsJson.data);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!hasMore || loadingMore || loading) return;

    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setLoadingMore(true);
          fetch(`/api/feed/home?limit=20&offset=${offset}`)
            .then((r) => r.json())
            .then((json) => {
              const newItems = json.data || [];
              if (newItems.length === 0) {
                setHasMore(false);
              } else {
                setItems((prev) => [...prev, ...newItems]);
                setHasMore(json.meta?.hasMore ?? false);
                setOffset(json.meta?.offset ?? offset + 20);
              }
              setLoadingMore(false);
            })
            .catch(() => setLoadingMore(false));
        }
      },
      { rootMargin: "400px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, loading, offset]);

  if (loading) {
    return (
      <Box p="md">
        <RankListSkeleton />
        <SectionSkeleton />
        <SectionSkeleton />
        <Stack gap="md" mt="md">
          {Array.from({ length: 5 }, (_, i) => (
            <Paper
              key={i}
              p="md"
              radius="lg"
              style={{
                background: "var(--mantine-color-cineSphereDark-1)",
                border: "1px solid var(--mantine-color-default-border)",
              }}
            >
              <Group gap="sm" align="flex-start" wrap="nowrap">
                <Box
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: "50%",
                    background: "rgba(255,255,255,0.06)",
                    flexShrink: 0,
                  }}
                />
                <Box style={{ flex: 1 }}>
                  <Box
                    style={{
                      height: 14,
                      width: "40%",
                      borderRadius: 4,
                      background: "rgba(255,255,255,0.06)",
                    }}
                  />
                  <Box
                    mt={8}
                    style={{
                      height: 72,
                      width: 48,
                      borderRadius: 8,
                      background: "rgba(255,255,255,0.04)",
                    }}
                  />
                </Box>
              </Group>
            </Paper>
          ))}
        </Stack>
      </Box>
    );
  }

  const hasSections =
    sections?.popularRightNow?.length ||
    sections?.trendingReviews?.length ||
    sections?.continueWatching?.length ||
    sections?.becauseYouWatched?.length ||
    sections?.trendingAmongFriends?.length;

  if (!hasSections && items.length === 0) {
    return (
      <Box
        p="xl"
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "60vh",
          textAlign: "center",
        }}
      >
        <TrendingIcon size={48} color="var(--mantine-color-gray-6)" />
        <Text size="lg" fw={600} mt="md" c="gray.3">
          Your feed is empty
        </Text>
        <Text size="sm" c="dimmed" mt={4} maw={400}>
          Follow people to see their movie activity here. Explore movies and
          connect with other movie lovers to get started.
        </Text>
        <Anchor
          component={Link}
          href="/explore"
          c="violet"
          fw={500}
          size="sm"
          mt="md"
        >
          Explore movies &rarr;
        </Anchor>
      </Box>
    );
  }

  return (
    <Box p="md">
      {hasSections && (
        <Stack gap={0} mb="md">
          {sections?.popularRightNow?.length > 0 && (
            <Box>
              <SectionHeader
                icon={SECTION_ICONS.popularRightNow}
                title="Popular Right Now"
              />
              <Stack gap={6} px="md" pb="md">
                {sections.popularRightNow.map((m, i) => (
                  <PopularRightNowCard key={`prn-${m.id}`} item={m} rank={i + 1} />
                ))}
              </Stack>
            </Box>
          )}

          {sections?.trendingReviews?.length > 0 && (
            <Box>
              <SectionHeader
                icon={SECTION_ICONS.trendingReviews}
                title="Trending Reviews"
              />
              <HorizontalScroll>
                {sections.trendingReviews.map((r) => (
                  <TrendingReviewCard key={r.id} item={r} />
                ))}
              </HorizontalScroll>
            </Box>
          )}

          {sections?.continueWatching?.length > 0 && (
            <Box>
              <SectionHeader
                icon={SECTION_ICONS.continueWatching}
                title="Continue Watching"
                href="/library"
              />
              <HorizontalScroll>
                {sections.continueWatching.map((item) => (
                  <DiaryMovieCard key={`cw-${item.movieId}`} item={item} />
                ))}
              </HorizontalScroll>
            </Box>
          )}

          {sections?.becauseYouWatched?.length > 0 && (
            <Box>
              <SectionHeader
                icon={SECTION_ICONS.becauseYouWatched}
                title="Because You Watched"
              />
              <HorizontalScroll>
                {sections.becauseYouWatched.map((m) => (
                  <MovieCard key={`byw-${m.id}`} movie={m} size="sm" />
                ))}
              </HorizontalScroll>
            </Box>
          )}

          {sections?.trendingAmongFriends?.length > 0 && (
            <Box>
              <SectionHeader
                icon={SECTION_ICONS.trendingAmongFriends}
                title="Trending Among Friends"
              />
              <HorizontalScroll>
                {sections.trendingAmongFriends.map((m) => (
                  <MovieCard key={`taf-${m.id}`} movie={m} size="sm" />
                ))}
              </HorizontalScroll>
            </Box>
          )}
        </Stack>
      )}

      {items.length > 0 && (
        <Group gap={8} px="md" py="sm">
          <Box style={{ flex: 1, height: 1, background: "var(--mantine-color-default-border)" }} />
          <Text size="xs" c="dimmed" fw={500}>
            Recent Activity
          </Text>
          <Box style={{ flex: 1, height: 1, background: "var(--mantine-color-default-border)" }} />
        </Group>
      )}

      <Stack gap="md">
        {items.map((item) => (
          <ActivityCard key={item.id} item={item} />
        ))}
      </Stack>

      <Box ref={sentinelRef} py="lg" ta="center">
        {loadingMore && <Loader color="violet" size="sm" />}
        {!hasMore && items.length > 0 && (
          <Text size="xs" c="dimmed">
            You&apos;re all caught up
          </Text>
        )}
      </Box>
    </Box>
  );
}
