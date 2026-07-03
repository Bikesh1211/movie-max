"use client";

import {
  Box,
  Text,
  Image,
  Group,
  Stack,
  Paper,
  ActionIcon,
  Tooltip,
  Anchor,
  Avatar,
  Badge,
  Button,
  Loader,
} from "@mantine/core";
import {
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  Star,
  TrendingUp,
  Clock,
  Film,
  Users,
  Flame,
  Edit3,
  Tv,
  MessageSquare,
  Swords,
  LogIn,
} from "lucide-react";
import Link from "next/link";
import { useRef, useEffect, type CSSProperties } from "react";
import { formatDistanceToNow } from "date-fns";
import { useAuth } from "@clerk/nextjs";
import { useSections, useHomeFeed } from "@/lib/queries/feed";
import { useSignInModal } from "@/lib/hooks/useSignInModal";

const IMG_BASE = "https://image.tmdb.org/t/p";

/* ─── Types ─── */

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
  user: { id: string; username: string; displayName: string; avatarUrl: string | null };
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
  id: number; title: string; posterPath: string | null; releaseDate: string; voteAverage: number;
}

interface DiaryMovieItem {
  movieId: number; movieTitle: string; moviePoster: string | null; movieReleaseDate: string;
  diaryRating: number | null; diaryWatchedAt: string;
}

interface SectionsData {
  trendingReviews: TrendingReviewItem[];
  popularRightNow: PopularMovieItem[];
  continueWatching: DiaryMovieItem[];
  becauseYouWatched: MovieItem[];
  trendingAmongFriends: MovieItem[];
}

const ACTIVITY_LABELS: Record<string, string> = {
  review: "reviewed", watchlist_add: "added to watchlist", rating: "rated",
  post: "created a post", follow: "followed", like_review: "liked a review",
  like_post: "liked a post", comment: "commented on",
};

/* ─── Quick Actions ─── */

const quickActions = [
  { label: "Review", icon: Edit3, href: "/create", color: "#6366F1" },
  { label: "Movies", icon: Tv, href: "/movies", color: "#8B5CF6" },
  { label: "Quotes", icon: MessageSquare, href: "/quotes", color: "#F59E0B" },
  { label: "Battles", icon: Swords, href: "/battles", color: "#818CF8" },
];

function QuickActions() {
  return (
    <Box px="md" py="sm" style={{ marginTop: -12, position: "relative", zIndex: 2 }}>
      <Paper
        p={6}
        radius="xl"
        style={{
          background: "rgba(14,19,37,0.85)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.06)",
          display: "flex",
          justifyContent: "space-around",
        }}
      >
        {quickActions.map((a) => (
          <Paper
            key={a.href}
            component={Link}
            href={a.href}
            p="xs"
            radius="xl"
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              cursor: "pointer",
              textDecoration: "none",
              transition: "background 0.15s",
            }}
          >
            <a.icon size={18} color={a.color} />
            <Text size="sm" fw={600} c="white">
              {a.label}
            </Text>
          </Paper>
        ))}
      </Paper>
    </Box>
  );
}

/* ─── Shared shimmer ─── */

const shimmer: CSSProperties = {
  backgroundImage:
    "linear-gradient(90deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.09) 50%, rgba(255,255,255,0.04) 100%)",
  backgroundSize: "200% 100%",
  animation: "shimmer 1.5s ease-in-out infinite",
};

/* ─── Section components ─── */

function SectionHeader({ icon, title, href, count }: { icon: React.ReactNode; title: string; href?: string; count?: number }) {
  return (
    <Group justify="space-between" align="center" px="md" pt="lg" pb={6}>
      <Group gap={8} align="center">
        <Box c="violet.5" style={{ display: "flex" }}>
          {icon}
        </Box>
        <Text size="md" fw={700} c="white">
          {title}
        </Text>
        {count !== undefined && (
          <Badge size="sm" radius="xl" variant="light" color="gray" styles={{ label: { fontWeight: 500 } }}>
            {count}
          </Badge>
        )}
      </Group>
      {href && (
        <Anchor component={Link} href={href} size="xs" c="violet.5" fw={600}>
          View all
        </Anchor>
      )}
    </Group>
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
    >
      {children}
    </Box>
  );
}

function MovieCard({ movie, size = "md" }: { movie: MovieItem; size?: "sm" | "md" }) {
  const w = size === "sm" ? 90 : 110;
  const h = size === "sm" ? 135 : 165;
  return (
    <Anchor component={Link} href={`/movies/${movie.id}`} underline="never" style={{ flexShrink: 0 }}>
      <Paper
        radius="md"
        style={{
          width: w,
          overflow: "hidden",
          background: "var(--mantine-color-cineSphereDark-2)",
          border: "1px solid var(--mantine-color-default-border)",
          transition: "transform 0.15s, box-shadow 0.15s",
        }}
      >
        <Box style={{ position: "relative" }}>
          <Image
            src={movie.posterPath ? `${IMG_BASE}/w185${movie.posterPath}` : "/placeholder-poster.svg"}
            alt={movie.title}
            w={w}
            h={h}
            fit="cover"
            fallbackSrc="/placeholder-poster.svg"
          />
          {movie.voteAverage > 0 && (
            <Badge size="xs" color="yellow" variant="filled" style={{ position: "absolute", top: 4, right: 4, pointerEvents: "none" }}>
              ★ {movie.voteAverage.toFixed(1)}
            </Badge>
          )}
        </Box>
        <Text size="xs" c="gray.4" fw={500} px={6} pb={6} pt={4} lineClamp={2} ta="center">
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
    <Anchor component={Link} href={`/movies/${item.movieId}`} underline="never" style={{ flexShrink: 0 }}>
      <Paper
        radius="md"
        style={{
          width: w,
          overflow: "hidden",
          background: "var(--mantine-color-cineSphereDark-2)",
          border: "1px solid var(--mantine-color-default-border)",
        }}
      >
        <Box style={{ position: "relative" }}>
          <Image
            src={item.moviePoster ? `${IMG_BASE}/w185${item.moviePoster}` : "/placeholder-poster.svg"}
            alt={item.movieTitle}
            w={w}
            h={h}
            fit="cover"
            fallbackSrc="/placeholder-poster.svg"
          />
          {item.diaryRating && (
            <Badge size="xs" color="yellow" variant="filled" style={{ position: "absolute", top: 4, right: 4, pointerEvents: "none" }}>
              {item.diaryRating}/5
            </Badge>
          )}
        </Box>
        <Text size="xs" c="gray.4" fw={500} px={6} pb={6} pt={4} lineClamp={2} ta="center">
          {item.movieTitle}
        </Text>
      </Paper>
    </Anchor>
  );
}

function TrendingReviewCard({ item }: { item: TrendingReviewItem }) {
  const backdrop = item.movieBackdrop ? `${IMG_BASE}/w500${item.movieBackdrop}` : null;
  return (
    <Anchor component={Link} href={`/movies/${item.movieId}`} underline="never" style={{ flexShrink: 0 }}>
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
        {backdrop && <Image src={backdrop} alt="" w={280} h={180} fit="cover" style={{ position: "absolute", inset: 0 }} />}
        <Box
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to top, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.3) 60%, rgba(0,0,0,0.05) 100%)",
          }}
        />
        <Box style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: 12 }}>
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
          <Text size="xs" c="gray.3" lineClamp={2} mb={6} style={{ lineHeight: 1.4 }}>
            &ldquo;{item.content.slice(0, 120)}{item.content.length > 120 ? "…" : ""}&rdquo;
          </Text>
          <Group gap={6} align="center">
            <Avatar src={item.userAvatarUrl} alt={item.userDisplayName} size={18} radius="xl" color="violet">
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

function PopularRightNowCard({ item, rank }: { item: PopularMovieItem; rank: number }) {
  const rankColors = ["#ffd700", "#c0c0c0", "#cd7f32", "transparent", "transparent"];
  const rankColor = rankColors[rank - 1];
  return (
    <Anchor component={Link} href={`/movies/${item.id}`} underline="never" style={{ display: "block" }}>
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
              background:
                rank <= 3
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
            src={item.posterPath ? `${IMG_BASE}/w92${item.posterPath}` : "/placeholder-poster.svg"}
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
              <Flame size={12} fill="var(--mantine-color-orange-6)" color="var(--mantine-color-orange-6)" />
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
        transition: "border-color 0.15s",
      }}
    >
      <Group gap="sm" align="flex-start" wrap="nowrap">
        <Anchor component={Link} href={`/profile?user=${item.user.username}`} underline="never">
          <Avatar src={item.user.avatarUrl} alt={item.user.displayName} radius="xl" size={40} color="violet">
            {item.user.displayName.charAt(0)}
          </Avatar>
        </Anchor>

        <Box style={{ flex: 1, minWidth: 0 }}>
          <Group gap={4} align="center" wrap="wrap">
            <Anchor component={Link} href={`/profile?user=${item.user.username}`} underline="never" fw={600} size="sm" c="white">
              {item.user.displayName}
            </Anchor>
            <Text size="sm" c="dimmed" span>
              {ACTIVITY_LABELS[item.type] || "did something"}
            </Text>
            {targetDisplayName && (
              <Anchor component={Link} href={`/profile?user=${targetUsername}`} underline="never" size="sm" c="violet.5" fw={500}>
                {targetDisplayName}
              </Anchor>
            )}
          </Group>
          <Text size="xs" c="dimmed" mt={2}>
            {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
          </Text>

          {(movieTitle || postTitle) && (
            <Group gap="sm" mt="sm" align="flex-start" wrap="nowrap">
              {moviePoster && (
                <Anchor component={Link} href={`/movies/${movieId}`} underline="never" style={{ flexShrink: 0 }}>
                  <Image src={`${IMG_BASE}/w92${moviePoster}`} alt={movieTitle || ""} w={48} h={72} radius="md" fit="cover" />
                </Anchor>
              )}
              <Box style={{ flex: 1, minWidth: 0 }}>
                {movieTitle && (
                  <Anchor component={Link} href={`/movies/${movieId}`} underline="never" fw={600} size="sm" c="white">
                    {movieTitle}
                  </Anchor>
                )}
                {rating && (
                  <Group gap={2} mt={4}>
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star key={i} size={14} fill={i < rating ? "var(--mantine-color-yellow-6)" : "none"} color={i < rating ? "var(--mantine-color-yellow-6)" : "var(--mantine-color-gray-6)"} />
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
            {[Heart, MessageCircle, Share2, Bookmark].map((Icon, i) => (
              <Tooltip key={i} label={["Like", "Comment", "Share", "Save"][i]} withArrow>
                <ActionIcon variant="subtle" size="sm" c="gray.5">
                  <Icon size={16} />
                </ActionIcon>
              </Tooltip>
            ))}
          </Group>
        </Box>
      </Group>
    </Paper>
  );
}

/* ─── Skeletons ─── */

function SectionSkeleton() {
  return (
    <Box px="md" py="sm">
      <Box style={{ height: 20, width: "40%", borderRadius: 4, ...shimmer }} />
      <Box mt="sm" style={{ display: "flex", gap: 10 }}>
        {Array.from({ length: 4 }, (_, i) => (
          <Box key={i} style={{ width: 100, height: 150, borderRadius: 12, flexShrink: 0, ...shimmer }} />
        ))}
      </Box>
    </Box>
  );
}

function FeedCardSkeleton() {
  return (
    <Paper p="md" radius="lg" style={{ background: "var(--mantine-color-cineSphereDark-1)", border: "1px solid var(--mantine-color-default-border)" }}>
      <Group gap="sm" align="flex-start" wrap="nowrap">
        <Box style={{ width: 40, height: 40, borderRadius: "50%", flexShrink: 0, ...shimmer }} />
        <Box style={{ flex: 1 }}>
          <Box style={{ height: 14, width: "40%", borderRadius: 4, ...shimmer }} />
          <Box style={{ height: 72, width: 48, borderRadius: 8, marginTop: 8, ...shimmer }} />
        </Box>
      </Group>
    </Paper>
  );
}

/* ─── Guest banner ─── */

function GuestBanner({ onSignIn }: { onSignIn: () => void }) {
  return (
    <Box px="md" py="sm">
      <Paper
        p="lg"
        radius="lg"
        style={{
          background: "linear-gradient(135deg, rgba(124,58,237,0.12), rgba(236,72,153,0.08))",
          border: "1px solid rgba(124,58,237,0.2)",
          textAlign: "center",
        }}
      >
        <Group justify="center" mb="sm">
          <LogIn size={24} color="var(--mantine-color-violet-5)" />
        </Group>
        <Text size="md" fw={600} c="white" mb={4}>
          Sign in to personalize your feed
        </Text>
        <Text size="sm" c="dimmed" mb="md">
          Follow people, track your watchlist, and get tailored recommendations.
        </Text>
        <Button
          variant="gradient"
          gradient={{ from: "violet", to: "pink" }}
          radius="xl"
          onClick={onSignIn}
          size="sm"
        >
          Sign In
        </Button>
      </Paper>
    </Box>
  );
}

/* ─── Main component ─── */

export function HomeFeed() {
  const { isSignedIn } = useAuth();
  const { openSignIn, signInModal } = useSignInModal();
  const { data: sections } = useSections();
  const {
    data: feedData,
    isLoading: feedLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useHomeFeed(20);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const sectionsData = sections as SectionsData | null;
  const items = feedData?.pages ?? [];
  const loading = feedLoading;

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

  /* ─── Loading state ─── */
  if (loading) {
    return (
      <Box>
        <QuickActions />
        <Box px="md" py="sm">
          <SectionSkeleton />
          <SectionSkeleton />
        </Box>
        <Stack gap="md" px="md" pb="md">
          {Array.from({ length: 4 }, (_, i) => (
            <FeedCardSkeleton key={i} />
          ))}
        </Stack>
      </Box>
    );
  }

  const hasSections =
    sectionsData?.popularRightNow?.length ||
    sectionsData?.trendingReviews?.length ||
    sectionsData?.continueWatching?.length ||
    sectionsData?.becauseYouWatched?.length ||
    sectionsData?.trendingAmongFriends?.length;

  /* ─── Empty state ─── */
  if (!hasSections && items.length === 0) {
    return (
      <Box>
        <QuickActions />
        <Box
          py="xl"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "40vh",
            textAlign: "center",
          }}
        >
          <TrendingUp size={48} color="var(--mantine-color-gray-6)" />
          <Text size="lg" fw={600} mt="md" c="gray.3">
            {isSignedIn ? "Your feed is empty" : "Welcome to CineLinq"}
          </Text>
          <Text size="sm" c="dimmed" mt={4} maw={400}>
            {isSignedIn
              ? "Follow people to see their movie activity here."
              : "Sign in to follow people, track movies, and get personalized recommendations."}
          </Text>
          {isSignedIn ? (
            <Anchor component={Link} href="/explore" c="violet.5" fw={500} size="sm" mt="md">
              Explore movies &rarr;
            </Anchor>
          ) : (
            <Button
              variant="gradient"
              gradient={{ from: "violet", to: "pink" }}
              radius="xl"
              onClick={openSignIn}
              size="sm"
              mt="md"
            >
              Sign In
            </Button>
          )}
        </Box>
        {signInModal}
      </Box>
    );
  }

  /* ─── Loading more skeleton ─── */
  const loadingMoreCards = isFetchingNextPage
    ? Array.from({ length: 2 }, (_, i) => <FeedCardSkeleton key={`loading-more-${i}`} />)
    : null;

  return (
    <Box>
      <QuickActions />

      {/* ─── Guest sign-in banner ─── */}
      {!isSignedIn && <GuestBanner onSignIn={openSignIn} />}

      {/* ─── Sections ─── */}
      {hasSections && (
        <Box px="md" pb="sm">
          {sectionsData?.popularRightNow?.length > 0 && (
            <Box>
              <SectionHeader icon={<Flame size={18} />} title="Popular Right Now" count={sectionsData.popularRightNow.length} />
              <Stack gap={6} pb="sm">
                {sectionsData.popularRightNow.map((m, i) => (
                  <PopularRightNowCard key={`prn-${m.id}`} item={m} rank={i + 1} />
                ))}
              </Stack>
            </Box>
          )}

          {sectionsData?.trendingReviews?.length > 0 && (
            <Box>
              <SectionHeader icon={<TrendingUp size={18} />} title="Trending Reviews" count={sectionsData.trendingReviews.length} />
              <Box pb="sm">
                <HorizontalScroll>
                  {sectionsData.trendingReviews.map((r) => (
                    <TrendingReviewCard key={r.id} item={r} />
                  ))}
                </HorizontalScroll>
              </Box>
            </Box>
          )}

          {isSignedIn && sectionsData?.continueWatching?.length > 0 && (
            <Box>
              <SectionHeader icon={<Clock size={18} />} title="Continue Watching" href="/library" count={sectionsData.continueWatching.length} />
              <Box pb="sm">
                <HorizontalScroll>
                  {sectionsData.continueWatching.map((item) => (
                    <DiaryMovieCard key={`cw-${item.movieId}`} item={item} />
                  ))}
                </HorizontalScroll>
              </Box>
            </Box>
          )}

          {isSignedIn && sectionsData?.becauseYouWatched?.length > 0 && (
            <Box>
              <SectionHeader icon={<Film size={18} />} title="Because You Watched" count={sectionsData.becauseYouWatched.length} />
              <Box pb="sm">
                <HorizontalScroll>
                  {sectionsData.becauseYouWatched.map((m) => (
                    <MovieCard key={`byw-${m.id}`} movie={m} size="sm" />
                  ))}
                </HorizontalScroll>
              </Box>
            </Box>
          )}

          {isSignedIn && sectionsData?.trendingAmongFriends?.length > 0 && (
            <Box>
              <SectionHeader icon={<Users size={18} />} title="Trending Among Friends" count={sectionsData.trendingAmongFriends.length} />
              <Box pb="sm">
                <HorizontalScroll>
                  {sectionsData.trendingAmongFriends.map((m) => (
                    <MovieCard key={`taf-${m.id}`} movie={m} size="sm" />
                  ))}
                </HorizontalScroll>
              </Box>
            </Box>
          )}
        </Box>
      )}

      {/* ─── Activity divider ─── */}
      {items.length > 0 && (
        <Group gap={8} px="md" py="sm">
          <Box style={{ flex: 1, height: 1, background: "var(--mantine-color-default-border)" }} />
          <Text size="xs" c="dimmed" fw={500}>
            Recent Activity
          </Text>
          <Box style={{ flex: 1, height: 1, background: "var(--mantine-color-default-border)" }} />
        </Group>
      )}

      {/* ─── Activity feed ─── */}
      <Stack gap="md" px="md" pb="md">
        {items.map((item) => (
          <Box key={item.id} style={{ animation: "fadeIn 0.3s ease" }}>
            <ActivityCard item={item} />
          </Box>
        ))}
        {loadingMoreCards}
      </Stack>

      {/* ─── Sentinel ─── */}
      <Box ref={sentinelRef} py="lg" ta="center">
        {isFetchingNextPage && <Loader color="violet" size="sm" />}
        {!hasNextPage && items.length > 0 && (
          <Text size="xs" c="dimmed">
            {isSignedIn ? "You&apos;re all caught up" : "That&apos;s all for now"}
          </Text>
        )}
      </Box>

      {signInModal}
    </Box>
  );
}
