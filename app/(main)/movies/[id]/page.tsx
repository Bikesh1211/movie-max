"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ActionIcon,
  Avatar,
  Badge,
  Box,
  Button,
  Group,
  Image,
  Modal,
  Paper,
  ScrollArea,
  Stack,
  Text,
  Textarea,
  Title,
  Tooltip,
} from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import {
  Star,
  Bookmark,
  Heart,
  ChevronRight,
  ExternalLink,
  Sparkles,
  Play,
  Share2,
  MessageCircle,
  Camera,
  Lightbulb,
  Film,
  ListVideo,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";

import { tmdbImage } from "@/lib/tmdb/client";
import type {
  TMDBMovie,
  TMDBCastMember,
  TMDBReleaseDatesResult,
  TMDBKeyword,
  TMDBExternalIds,
  TMDBProductionCompany,
  TMDBWatchProviders,
  TMDBVideo,
} from "@/lib/tmdb/types";
import type { MovieFact } from "@/lib/wikipedia/client";
import { MovieVideos } from "@/components/movies/MovieVideos";
import { MediaGallery } from "@/components/movies/MediaGallery";
import { StreamPlayer } from "@/components/streaming/StreamPlayer";
import type { TMDBMovieImage } from "@/lib/tmdb/types";
import { useXp } from "@/components/xp/XpProvider";
import { NextWatchCard } from "@/components/next-watch/NextWatchCard";
import { useMovieDetail, useSimilarMovies, useMovieRecommendations } from "@/lib/queries/movies";
import { useUserMovieEntry } from "@/lib/queries/diary";
import { useFriends } from "@/lib/queries/friends";
import { useAddUserMovie, useDeleteUserMovie, useSubmitReview, useSendRecommendation } from "@/lib/queries/mutations";
import { MovieHero } from "@/components/movies/MovieHero";
import { MovieTabs, OverviewTab, CastTab, ReviewsTab, DiscussionsTab, MediaTab, TriviaTab, RecommendationsTab } from "@/components/movies/MovieTabs";
import { RightSidebar } from "@/components/movies/RightSidebar";
import { SimilarMoviesRow } from "@/components/movies/SimilarMoviesRow";
import { WatchPartyCreate } from "@/components/movies/WatchPartyCreate";
import { getSidebarStats, getCommunityPosts, getAiRecommendations } from "@/lib/mock-data";
import { useSignInModal } from "@/lib/hooks/useSignInModal";

interface NextWatchMovie {
  id: number;
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string;
  voteAverage: number;
  overview: string;
  genres: { id: number; name: string }[];
  genreOverlap: number;
  score: number;
  trailerKey: string | null;
}

interface MovieResponse extends TMDBMovie {
  releaseDates: TMDBReleaseDatesResult[];
  keywords: TMDBKeyword[];
  externalIds: TMDBExternalIds;
  videos: TMDBVideo[];
}

function formatRuntime(minutes: number): string {
  if (!minutes) return "—";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
}

function formatCurrency(amount: number): string {
  if (!amount) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getUSCertification(releaseDates: TMDBReleaseDatesResult[]): string {
  const us = releaseDates.find((r) => r.iso_3166_1 === "US");
  if (!us) return "";
  const theatrical = us.release_dates.find((d) => d.type === 3);
  if (theatrical?.certification) return theatrical.certification;
  const digital = us.release_dates.find((d) => d.type === 4);
  if (digital?.certification) return digital.certification;
  return us.release_dates[0]?.certification || "";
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
  const router = useRouter();
  const movieId = Number(id);
  const { triggerXpGain } = useXp();
  const { isSignedIn } = useAuth();
  const { openSignIn, signInModal } = useSignInModal();
  const isMobile = useMediaQuery("(max-width: 62em)");

  const { data: movie, isLoading: loading } = useMovieDetail(movieId) as {
    data: MovieResponse | undefined;
    isLoading: boolean;
  };
  const { data: userEntry } = useUserMovieEntry(movieId) as {
    data: {
      id: string;
      status: "plan_to_watch" | "watching" | "watched";
      rating: number | null;
    } | undefined;
  };
  const { data: similarMovies } = useSimilarMovies(movieId);
  const { data: recommendations } = useMovieRecommendations(movieId);

  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const reviewRef = useRef<HTMLDivElement>(null);
  const [recommendOpen, setRecommendOpen] = useState(false);
  const [facts, setFacts] = useState<MovieFact[]>([]);
  const [factsLoading, setFactsLoading] = useState(true);
  const [backdrops, setBackdrops] = useState<TMDBMovieImage[]>([]);
  const [posters, setPosters] = useState<TMDBMovieImage[]>([]);
  const [mediaLoading, setMediaLoading] = useState(true);

  const [showNextWatch, setShowNextWatch] = useState(false);
  const [nextWatchRecs, setNextWatchRecs] = useState<NextWatchMovie[]>([]);
  const [nextWatchLoading, setNextWatchLoading] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);

  const addMovieMutation = useAddUserMovie();
  const deleteMovieMutation = useDeleteUserMovie();
  const submitReviewMutation = useSubmitReview();
  const sendRecommendationMutation = useSendRecommendation();

  const { data: friends } = useFriends() as {
    data: { id: string; displayName: string; avatarUrl: string | null }[] | undefined;
  };

  const fetchNextWatch = useCallback(async () => {
    if (nextWatchLoading || showNextWatch) return;
    setNextWatchLoading(true);
    try {
      const res = await fetch("/api/next-watch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movieId }),
      });
      const json = await res.json();
      if (json.data && json.data.length > 0) {
        setNextWatchRecs(json.data);
        setShowNextWatch(true);
      }
    } catch {
      // silent
    }
    setNextWatchLoading(false);
  }, [movieId, nextWatchLoading, showNextWatch]);

  const requireAuth = useCallback(() => {
    if (!isSignedIn) {
      openSignIn();
      return false;
    }
    return true;
  }, [isSignedIn, openSignIn]);

  const updateMovieStatus = useCallback(
    (newStatus: "plan_to_watch" | "watching" | "watched") => {
      if (!requireAuth()) return;
      addMovieMutation.mutate(
        { movieId, status: newStatus, rating: null },
        {
          onSuccess: (json) => {
            if (json.xp) triggerXpGain(json.xp);
            if (newStatus === "watched") fetchNextWatch();
          },
        },
      );
    },
    [movieId, addMovieMutation, triggerXpGain, fetchNextWatch, requireAuth],
  );

  const removeMovieFromList = useCallback(() => {
    if (!requireAuth()) return;
    deleteMovieMutation.mutate(movieId);
  }, [movieId, deleteMovieMutation, requireAuth]);

  const openRecommend = () => {
    if (!requireAuth()) return;
    setRecommendOpen(true);
  };

  const loadReviews = useCallback(() => {
    setReviewsLoading(true);
    fetch(`/api/reviews?movieId=${id}&limit=20`)
      .then((r) => r.json())
      .then((json) => {
        const list: ReviewItem[] = json.data || [];
        setReviews(list);
        if (json.myReview) {
          setReviewText(json.myReview.content);
          setRating(json.myReview.rating);
          setEditingReviewId(json.myReview.id);
        }
        setReviewsLoading(false);
      })
      .catch(() => setReviewsLoading(false));
  }, [id]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const sendRecommendation = useCallback(
    (friendId: string) => {
      sendRecommendationMutation.mutate(
        { movieId, recipientId: friendId },
        {
          onSuccess: () => {
            setRecommendOpen(false);
            router.push(`/messages/${friendId}`);
          },
        },
      );
    },
    [movieId, sendRecommendationMutation, router],
  );

  const handleSubmitReview = useCallback(async () => {
    if (!requireAuth()) return;
    if (!reviewText.trim() || !rating) return;
    submitReviewMutation.mutate(
      { movieId, content: reviewText.trim(), rating },
      {
        onSuccess: (json) => {
          if (json.xp) triggerXpGain(json.xp);
          setReviewText("");
          setRating(0);
          setEditingReviewId(null);
          setReviewsLoading(true);
          fetchNextWatch();
          loadReviews();
        },
      },
    );
  }, [reviewText, rating, movieId, id, submitReviewMutation, triggerXpGain, fetchNextWatch, loadReviews, requireAuth]);

  const isPending = addMovieMutation.isPending || deleteMovieMutation.isPending;
  const isRecommending = sendRecommendationMutation.isPending;

  const handleAddToWatchlist = useCallback(() => {
    if (userEntry) {
      removeMovieFromList();
    } else {
      updateMovieStatus("plan_to_watch");
    }
  }, [userEntry, removeMovieFromList, updateMovieStatus]);

  const handleShare = useCallback(() => {
    if (navigator.share) {
      navigator.share({ title: movie?.title, url: window.location.href }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
  }, [movie?.title]);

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
  const writers = movie.credits?.crew?.filter((c) => c.job === "Writer" || c.job === "Screenplay") ?? [];
  const writerNames = writers.map((w) => w.name);
  const topCast = movie.credits?.cast?.slice(0, 8) ?? [];
  const allCast = movie.credits?.cast ?? [];
  const certification = getUSCertification(movie.releaseDates || []);
  const collection = movie.belongs_to_collection;
  const hasBudget = movie.budget > 0;
  const hasRevenue = movie.revenue > 0;
  const trailer = movie.videos?.find((v) => v.type === "Trailer" && v.site === "YouTube");
  const trailerKey = trailer?.key ?? null;

  const sidebarStats = getSidebarStats();
  const communityPosts = getCommunityPosts();
  const aiRecs = getAiRecommendations();

  const reviewDistribution: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach((r) => {
    if (r.rating >= 1 && r.rating <= 5) reviewDistribution[r.rating]++;
  });
  const avgRating = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  const watchProvidersContent = movie.watchProviders && Object.keys(movie.watchProviders).length > 0 ? (
    <Box>
      {(["flatrate", "rent", "buy"] as const).map((type) => {
        const providers = Object.values(movie.watchProviders)
          .flatMap((r) => r[type] || [])
          .slice(0, 8);
        if (providers.length === 0) return null;
        const label = type === "flatrate" ? "Stream" : type === "rent" ? "Rent" : "Buy";
        return (
          <Box key={type} mb="xs">
            <Text size="xs" c="dimmed" mb={4} tt="uppercase" fw={600}>{label}</Text>
            <Group gap="xs">
              {providers.map((p, i) => (
                <Tooltip key={`${p.provider_name}-${i}`} label={p.provider_name}>
                  <Image
                    src={tmdbImage.logo(p.logo_path, "w92")}
                    alt={p.provider_name}
                    w={40}
                    h={40}
                    radius="md"
                    style={{ objectFit: "cover" }}
                  />
                </Tooltip>
              ))}
            </Group>
          </Box>
        );
      })}
    </Box>
  ) : null;

  const writeReviewSection = (
    <Paper p="md" radius="md" mb="xl" style={{ background: "var(--mantine-color-cineSphereDark-2)" }}>
      <Group justify="space-between" mb="sm">
        <Text fw={600} size="sm">{editingReviewId ? "Edit Your Review" : "Write a Review"}</Text>
        {editingReviewId && (
          <Button
            variant="subtle"
            size="xs"
            color="gray"
            radius="xl"
            onClick={() => {
              setReviewText("");
              setRating(0);
              setEditingReviewId(null);
            }}
          >
            Cancel
          </Button>
        )}
      </Group>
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
          variant="filled"
          radius="xl"
          size="sm"
          loading={submitReviewMutation.isPending}
          disabled={!reviewText.trim() || !rating}
          onClick={handleSubmitReview}
        >
          {editingReviewId ? "Update Review" : "Post Review"}
        </Button>
      </Group>
    </Paper>
  );

  const reviewsContent = reviews.length > 0 ? (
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
  );

  const smartBadges = [
    ...(certification ? [{ label: certification, color: "rgba(255,255,255,0.15)" }] : []),
    ...(movie.vote_average >= 7 ? [{ label: "Top Rated", color: "linear-gradient(135deg, #f59e0b, #ef4444)", icon: <Star size={10} fill="white" /> }] : []),
    ...(movie.popularity > 50 ? [{ label: `Trending #${Math.round(movie.popularity)}`, color: "linear-gradient(135deg, #f97316, #ec4899)", icon: <Sparkles size={10} /> }] : []),
  ];

  return (
    <Box>
      {/* ─── Premium Cinematic Hero ─── */}
      <MovieHero
        tmdbId={Number(id)}
        kind="movie"
        title={movie.title}
        backdropUrl={backdrop}
        posterUrl={poster}
        year={movie.release_date?.slice(0, 4) || "—"}
        genres={movie.genres}
        tagline={movie.tagline}
        rating={movie.vote_average ?? 0}
        certification={certification}
        runtime={movie.runtime > 0 ? formatRuntime(movie.runtime) : undefined}
        overview={movie.overview}
        imdbId={movie.externalIds?.imdb_id}
        trailerKey={trailerKey}
        watchProviders={movie.watchProviders as any}
        isInWatchlist={!!userEntry}
        isFavorited={isFavorited}
        onFavorite={() => setIsFavorited((v) => !v)}
        onWatchlist={() => userEntry ? removeMovieFromList() : updateMovieStatus("plan_to_watch")}
        onShare={handleShare}
        smartBadges={smartBadges}
        popularity={movie.popularity}
        tmdbScore={movie.vote_average ? Math.round(movie.vote_average * 10) : undefined}
      />

      {/* ─── Content: Main + Sidebar ─── */}
      <Box maw={1280} mx="auto" px="md" py="xl" style={{ paddingBottom: isMobile ? "calc(56px + env(safe-area-inset-bottom, 8px) + 80px)" : 0 }}>
        <Group align="flex-start" gap="xl">
          {/* ─── Main Content ─── */}
          <Box style={{ flex: 1, minWidth: 0 }}>
            {/* Next Watch */}
            {showNextWatch && nextWatchRecs.length > 0 && (
              <Box mb="xl">
                <NextWatchCard
                  sourceTitle={movie.title}
                  recommendations={nextWatchRecs}
                  onDismiss={() => setShowNextWatch(false)}
                />
              </Box>
            )}

            {/* Collection card */}
            {collection && (
              <Paper
                p="md"
                radius="lg"
                mb="xl"
                style={{
                  background: "linear-gradient(135deg, rgba(124,58,237,0.08), rgba(168,85,247,0.03))",
                  border: "1px solid rgba(124,58,237,0.12)",
                }}
              >
                <Group gap="md">
                  {collection.poster_path && (
                    <Image
                      src={tmdbImage.poster(collection.poster_path, "w92")}
                      alt={collection.name}
                      w={54}
                      h={80}
                      radius="md"
                      style={{ objectFit: "cover", flexShrink: 0 }}
                    />
                  )}
                  <Box style={{ flex: 1 }}>
                    <Text size="xs" c="dimmed" tt="uppercase" fw={600}>Part of Collection</Text>
                    <Text fw={600} size="lg">{collection.name}</Text>
                  </Box>
                  <Button
                    variant="subtle"
                    radius="xl"
                    rightSection={<ChevronRight size={16} />}
                    component="a"
                    href={`/collections/${collection.id}`}
                  >
                    View
                  </Button>
                </Group>
              </Paper>
            )}

            {/* Watch Party */}
            <WatchPartyCreate
              movieTvId={movieId}
              kind="movie"
              title={movie.title}
            />

            {/* Trailers */}
            {!loading && movie?.videos && movie.videos.length > 0 && (
              <Box mb="xl">
                <MovieVideos movieId={movieId} videos={movie.videos} compact />
              </Box>
            )}

            {/* ─── Premium Tabs Section ─── */}
            <MovieTabs
              tabs={[
                { id: "overview", label: "Overview" },
                { id: "cast", label: "Cast", count: allCast.length },
                { id: "more", label: "More" },
              ]}
              morePills={[
                { id: "reviews", label: "Reviews", icon: <Star size={14} />, count: reviews.length },
                { id: "discussions", label: "Discussions", icon: <MessageCircle size={14} />, count: communityPosts.length },
                { id: "media", label: "Media", icon: <Camera size={14} />, count: backdrops.length + posters.length },
                { id: "trivia", label: "Trivia", icon: <Lightbulb size={14} />, count: facts.length },
                { id: "recommendations", label: "Recommendations", icon: <Film size={14} /> },
              ]}
              moreContent={{
                reviews: (
                  <ReviewsTab
                    reviews={reviewsContent}
                    writeReview={writeReviewSection}
                    stats={{
                      average: avgRating,
                      total: reviews.length,
                      distribution: reviewDistribution,
                    }}
                  />
                ),
                discussions: (
                  <DiscussionsTab discussions={communityPosts} />
                ),
                media: (
                  <MediaTab
                    backdrops={backdrops}
                    posters={posters}
                    kind="movie"
                    movieId={movieId}
                  />
                ),
                trivia: (
                  <TriviaTab facts={facts} />
                ),
                recommendations: (
                  <RecommendationsTab
                    similar={
                      recommendations && recommendations.length > 0 ? (
                        <SimilarMoviesRow
                          title="Recommendations"
                          movies={recommendations.map((m) => ({
                            id: m.id,
                            title: m.title,
                            poster: m.poster_path ? (tmdbImage.poster(m.poster_path, "w342") ?? undefined) : undefined,
                            rating: m.vote_average,
                            year: m.release_date?.slice(0, 4) || "—",
                          }))}
                        />
                      ) : (
                        <Box>
                          <Text fw={600} size="lg" mb="md">Similar Movies</Text>
                          <Text c="dimmed" size="sm">
                            Discover movies similar to {movie.title}. Similarity is based on genre overlap, keywords, and audience preferences.
                          </Text>
                          {movie.externalIds?.imdb_id && (
                            <Button
                              component="a"
                              href={`https://www.imdb.com/title/${movie.externalIds.imdb_id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              variant="outline"
                              radius="xl"
                              size="sm"
                              mt="md"
                              leftSection={<ExternalLink size={14} />}
                            >
                              View on IMDb
                            </Button>
                          )}
                        </Box>
                      )
                    }
                    aiRecs={
                      <Box>
                        <Group gap={6} mb="md">
                          <Sparkles size={16} color="var(--mantine-color-violet-5)" />
                          <Text fw={600} size="lg">Recommended For You</Text>
                        </Group>
                        <Box
                          style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
                            gap: 12,
                          }}
                        >
                          {aiRecs.map((rec) => (
                            <Paper
                              key={rec.id}
                              p="sm"
                              radius="md"
                              style={{
                                background: "var(--mantine-color-cineSphereDark-2)",
                                cursor: "pointer",
                                transition: "transform 0.15s",
                              }}
                              onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; }}
                              onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; }}
                            >
                              <Box
                                style={{
                                  width: "100%",
                                  height: 200,
                                  borderRadius: 8,
                                  background: "linear-gradient(135deg, rgba(124,58,237,0.1), rgba(168,85,247,0.05))",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  marginBottom: 8,
                                }}
                              >
                                <Text size="xs" c="dimmed" ta="center" px="xs">
                                  {rec.title}
                                </Text>
                              </Box>
                              <Text size="sm" fw={500} lineClamp={1}>{rec.title}</Text>
                              <Group gap={4} mt={2}>
                                <Star size={10} fill="var(--mantine-color-yellow-5)" color="var(--mantine-color-yellow-5)" />
                                <Text size="xs" fw={600}>{rec.rating}</Text>
                                <Text size="xs" c="dimmed">· {rec.year}</Text>
                              </Group>
                              <Text size="xs" c="dimmed" mt={2}>{rec.reason}</Text>
                            </Paper>
                          ))}
                        </Box>
                      </Box>
                    }
                  />
                ),
              }}
            >
              {{
                overview: (
                  <OverviewTab
                    overview={movie.overview}
                    director={director ? { name: director.name, id: director.id } : null}
                    writerNames={writerNames.slice(0, 3)}
                    cast={topCast}
                    budget={hasBudget ? formatCurrency(movie.budget) : undefined}
                    revenue={hasRevenue ? formatCurrency(movie.revenue) : undefined}
                    productionCompanies={movie.production_companies}
                    originalLanguage={movie.original_language?.toUpperCase()}
                    status={movie.status}
                    releaseDate={movie.release_date ? new Date(movie.release_date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : undefined}
                    spokenLanguages={movie.spoken_languages?.map((l) => l.english_name).join(", ")}
                    countries={movie.production_countries?.map((c) => c.name).join(", ")}
                    popularity={movie.popularity}
                    keywords={movie.keywords}
                    watchProviders={watchProvidersContent}
                  />
                ),
                cast: (
                  <CastTab
                    cast={allCast}
                    onPersonClick={(personId) => router.push(`/person/${personId}`)}
                    crew={movie.credits?.crew?.filter((c) => c.job === "Director" || c.job === "Writer" || c.job === "Screenplay")?.slice(0, 5).map((c) => ({ name: c.name, job: c.job, id: c.id, profile_path: c.profile_path }))}
                  />
                ),
              }}
            </MovieTabs>

            {/* ─── Similar Movies Rows ─── */}
            <Box mt="xl">
              {similarMovies && similarMovies.length > 0 && (
                <SimilarMoviesRow
                  title="More Like This"
                  movies={similarMovies.map((m) => ({
                    id: m.id,
                    title: m.title,
                    poster: m.poster_path ? (tmdbImage.poster(m.poster_path, "w342") ?? undefined) : undefined,
                    rating: m.vote_average,
                    year: m.release_date?.slice(0, 4) || "—",
                  }))}
                />
              )}
              <SimilarMoviesRow
                title="Because You Watched"
                subtitle={movie.title}
                movies={[]}
              />
            </Box>
          </Box>

          {/* ─── Right Sidebar ─── */}
          <RightSidebar
            stats={sidebarStats}
            genres={movie.genres}
            posts={communityPosts}
            onAddToWatchlist={handleAddToWatchlist}
            isInWatchlist={!!userEntry}
            onShare={handleShare}
          />
        </Group>
      </Box>

      {/* ─── Mobile Sticky Bottom Bar (above global MobileNav) ─── */}
      {isMobile && (
        <Box
          style={{
            position: "fixed",
            bottom: "calc(56px + env(safe-area-inset-bottom, 8px))",
            left: 0,
            right: 0,
            zIndex: 900,
            background: "rgba(11,11,15,0.95)",
            backdropFilter: "blur(16px)",
            borderTop: "1px solid rgba(255,255,255,0.06)",
            padding: "10px 16px",
            paddingBottom: "10px",
          }}
        >
          <Group justify="space-between">
            <Button
              variant="gradient"
              gradient={{ from: "violet", to: "pink" }}
              radius="md"
              size="md"
              style={{ flex: 1, fontWeight: 600 }}
              leftSection={<Play size={18} fill="white" />}
              onClick={handleAddToWatchlist}
            >
              {userEntry ? "In Watchlist" : "Watchlist"}
            </Button>
            <ActionIcon
              variant="subtle"
              color="gray"
              size="xl"
              radius="xl"
              onClick={handleShare}
              style={{
                background: "rgba(255,255,255,0.06)",
                width: 44,
                height: 44,
              }}
            >
              <Share2 size={18} />
            </ActionIcon>
            <ActionIcon
              variant="subtle"
              color="gray"
              size="xl"
              radius="xl"
              onClick={() => setIsFavorited((v) => !v)}
              style={{
                background: "rgba(255,255,255,0.06)",
                width: 44,
                height: 44,
              }}
            >
              <Heart size={18} fill={isFavorited ? "currentColor" : "none"} color={isFavorited ? "var(--mantine-color-red-5)" : undefined} />
            </ActionIcon>
            <ActionIcon
              variant="subtle"
              color="gray"
              size="xl"
              radius="xl"
              onClick={openRecommend}
              style={{
                background: "rgba(255,255,255,0.06)",
                width: 44,
                height: 44,
              }}
            >
              <MessageCircle size={18} />
            </ActionIcon>
          </Group>
        </Box>
      )}

      {/* ─── Recommend Modal ─── */}
      <Modal
        opened={recommendOpen}
        onClose={() => setRecommendOpen(false)}
        title="Recommend to a friend"
        centered
      >
        {!friends || friends.length === 0 ? (
          <Text c="dimmed" ta="center" py="md">You're not following anyone yet.</Text>
        ) : (
          <Stack gap="xs">
            {friends.map((friend) => (
              <Paper
                key={friend.id}
                p="sm"
                radius="md"
                style={{ cursor: "pointer", background: "var(--mantine-color-gray-8)" }}
                onClick={() => !isRecommending && sendRecommendation(friend.id)}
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

      {signInModal}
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
