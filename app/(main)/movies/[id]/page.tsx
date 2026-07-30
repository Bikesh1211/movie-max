"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import {
  ActionIcon,
  Avatar,
  Box,
  Button,
  Group,
  Image,
  Paper,
  Stack,
  Text,
  Textarea,
  Title,
} from "@mantine/core";
import {
  Star,
  Heart,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/queries/client";

import { tmdbImage } from "@/lib/tmdb/client";
import type {
  TMDBMovie,
  TMDBReleaseDatesResult,
  TMDBKeyword,
  TMDBExternalIds,
  TMDBVideo,
} from "@/lib/tmdb/types";
import type { MovieFact } from "@/lib/wikipedia/client";
import { MovieVideos } from "@/components/movies/MovieVideos";
import { StreamPlayer, type StreamPlayerHandle } from "@/components/streaming/StreamPlayer";
import { DetailHero } from "@/components/detail/DetailHero";
import { DetailFacts } from "@/components/detail/DetailFacts";
import { usePlaybackParams } from "@/hooks/usePlaybackParams";
import type { TMDBMovieImage } from "@/lib/tmdb/types";
import { useXp } from "@/components/xp/XpProvider";
import { NextWatchCard } from "@/components/next-watch/NextWatchCard";
import { useMovieDetail, useSimilarMovies, useMovieRecommendations } from "@/lib/queries/movies";
import { useUserMovieEntry } from "@/lib/queries/diary";
import { useAddUserMovie, useDeleteUserMovie, useSubmitReview } from "@/lib/queries/mutations";
import { ReviewsTab, MediaTab, TriviaTab } from "@/components/movies/MovieTabs";
import { SimilarMoviesRow } from "@/components/movies/SimilarMoviesRow";
import { WatchPartyCreate } from "@/components/movies/WatchPartyCreate";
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
  const movieId = Number(id);
  const { triggerXpGain } = useXp();
  const { isSignedIn } = useAuth();
  const { openSignIn, signInModal } = useSignInModal();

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

  // The review list and the viewer's own review come from one request.
  // The compose form derives its values from that response until the
  // viewer edits, which keeps the form off an effect.
  const {
    data: reviewData,
    isLoading: reviewsLoading,
    refetch: refetchReviews,
  } = useQuery({
    queryKey: ["movie-reviews", movieId],
    queryFn: () =>
      api<{ data: ReviewItem[]; myReview?: ReviewItem | null }>(
        `/api/reviews?movieId=${movieId}&limit=20`,
      ),
    staleTime: 30_000,
    enabled: movieId > 0,
  });

  const reviews = reviewData?.data ?? [];
  const myReview = reviewData?.myReview ?? null;

  const [draft, setDraft] = useState<{ text: string; rating: number } | null>(null);
  const reviewText = draft?.text ?? myReview?.content ?? "";
  const rating = draft?.rating ?? myReview?.rating ?? 0;
  const editingReviewId = draft === null ? (myReview?.id ?? null) : null;

  const setReviewText = useCallback(
    (text: string) => setDraft((current) => ({ rating: current?.rating ?? 0, text })),
    [],
  );
  const setRating = useCallback(
    (value: number) => setDraft((current) => ({ text: current?.text ?? "", rating: value })),
    [],
  );
  const [hoverRating, setHoverRating] = useState(0);
  const reviewRef = useRef<HTMLDivElement>(null);
  const { data: facts = [] } = useQuery({
    queryKey: ["movie-facts", movieId],
    queryFn: () => api<{ data: MovieFact[] }>(`/api/movies/${movieId}/facts`),
    select: (res) => res.data,
    staleTime: Infinity,
    enabled: movieId > 0,
  });

  const { data: images } = useQuery({
    queryKey: ["movie-images", movieId],
    queryFn: () =>
      api<{ data: { backdrops: TMDBMovieImage[]; posters: TMDBMovieImage[] } }>(
        `/api/movies/${movieId}/images`,
      ),
    select: (res) => res.data,
    staleTime: Infinity,
    enabled: movieId > 0,
  });
  const backdrops = images?.backdrops ?? [];
  const posters = images?.posters ?? [];

  const [showNextWatch, setShowNextWatch] = useState(false);
  const [nextWatchRecs, setNextWatchRecs] = useState<NextWatchMovie[]>([]);
  const [nextWatchLoading, setNextWatchLoading] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);

  const playback = usePlaybackParams();
  const playerRef = useRef<StreamPlayerHandle | null>(null);
  const autoPlayed = useRef(false);

  // Honour `?play=1` from the hero and Continue Watching cards.
  useEffect(() => {
    if (!playback.autoPlay || autoPlayed.current || !movie) return;
    autoPlayed.current = true;
    playerRef.current?.open();
  }, [playback.autoPlay, movie]);

  const addMovieMutation = useAddUserMovie();
  const deleteMovieMutation = useDeleteUserMovie();
  const submitReviewMutation = useSubmitReview();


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






  const handleSubmitReview = useCallback(async () => {
    if (!requireAuth()) return;
    if (!reviewText.trim() || !rating) return;
    submitReviewMutation.mutate(
      { movieId, content: reviewText.trim(), rating },
      {
        onSuccess: (json) => {
          if (json.xp) triggerXpGain(json.xp);
          setDraft(null);
          fetchNextWatch();
          void refetchReviews();
        },
      },
    );
  }, [
    reviewText,
    rating,
    movieId,
    submitReviewMutation,
    triggerXpGain,
    fetchNextWatch,
    refetchReviews,
    requireAuth,
  ]);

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
        <Box maw={1280} mx="auto" px="var(--cine-gutter)" py="xl">
          <Stack gap="md">
            {[60, 80, 40, 90, 50].map((width) => (
              <SkeletonBar key={width} width={width} />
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
  const director = movie.credits?.crew?.find((c) => c.job === "Director");
  const writers = movie.credits?.crew?.filter((c) => c.job === "Writer" || c.job === "Screenplay") ?? [];
  const writerNames = writers.map((w) => w.name);
  const allCast = movie.credits?.cast ?? [];
  const certification = getUSCertification(movie.releaseDates || []);
  const collection = movie.belongs_to_collection;


  const reviewDistribution: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach((r) => {
    if (r.rating >= 1 && r.rating <= 5) reviewDistribution[r.rating]++;
  });
  const avgRating = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;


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
              setDraft({ text: "", rating: 0 });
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


  return (
    <Box className="cine-full-bleed">
      <DetailHero
        title={movie.title}
        backdropPath={movie.backdrop_path}
        tagline={movie.tagline}
        year={movie.release_date?.slice(0, 4) || "—"}
        lengthLabel={movie.runtime > 0 ? formatRuntime(movie.runtime) : undefined}
        rating={movie.vote_average ?? 0}
        certification={certification}
        genres={movie.genres}
        onPlay={() => playerRef.current?.open()}
        inList={!!userEntry}
        onToggleList={() =>
          userEntry ? removeMovieFromList() : updateMovieStatus("plan_to_watch")
        }
        liked={isFavorited}
        onToggleLike={() => setIsFavorited((value) => !value)}
        onShare={handleShare}
      />

      {/* Page-level player — the hero owns the play button. */}
      <StreamPlayer
        ref={playerRef}
        tmdbId={movieId}
        kind="movie"
        title={movie.title}
        posterUrl={backdrop}
        showPlayButton={false}
        watchSession={{
          mediaType: "movie",
          mediaId: movieId,
          title: movie.title,
          posterPath: movie.poster_path,
          backdropPath: movie.backdrop_path,
          durationSeconds: movie.runtime > 0 ? movie.runtime * 60 : null,
          initialPositionSeconds: playback.resumeSeconds,
        }}
      />

      <DetailFacts
        overview={movie.overview}
        cast={allCast}
        authors={
          director
            ? { label: "Director", names: [director.name] }
            : undefined
        }
        genres={movie.genres}
        watchProviders={movie.watchProviders}
        extraFacts={[
          ...(writerNames.length
            ? [{ label: "Writers", values: writerNames.slice(0, 3).map((name) => ({ name })) }]
            : []),
          ...(movie.production_companies?.length
            ? [{
                label: "Studio",
                values: movie.production_companies.slice(0, 3).map((company) => ({
                  name: company.name,
                  href: `/studios/${company.id}`,
                })),
              }]
            : []),
          ...(movie.status ? [{ label: "Status", values: [{ name: movie.status }] }] : []),
        ]}
      />

      {showNextWatch && nextWatchRecs.length > 0 && (
        <Box px="var(--cine-gutter)" mt="var(--cine-row-gap)">
          <NextWatchCard
            sourceTitle={movie.title}
            recommendations={nextWatchRecs}
            onDismiss={() => setShowNextWatch(false)}
          />
        </Box>
      )}

      {collection && (
        <Box px="var(--cine-gutter)" mt="var(--cine-row-gap)">
          <Paper
            p="lg"
            radius="lg"
            style={{
              background: "var(--cine-layer-1)",
              border: "1px solid var(--cine-hairline)",
            }}
          >
            <Group gap="md" wrap="nowrap">
              {collection.poster_path && (
                <Image
                  src={tmdbImage.poster(collection.poster_path, "w92")}
                  alt=""
                  w={54}
                  h={80}
                  radius="md"
                  style={{ objectFit: "cover", flexShrink: 0 }}
                />
              )}
              <Box style={{ flex: 1, minWidth: 0 }}>
                <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                  Part of a collection
                </Text>
                <Text fw={600} size="lg" lineClamp={1}>
                  {collection.name}
                </Text>
              </Box>
              <Button
                variant="default"
                radius="xl"
                rightSection={<ChevronRight size={16} />}
                component={Link}
                href={`/collections/${collection.id}`}
              >
                View
              </Button>
            </Group>
          </Paper>
        </Box>
      )}

      <Box px="var(--cine-gutter)" mt="var(--cine-row-gap)">
        <WatchPartyCreate movieTvId={movieId} kind="movie" title={movie.title} />
      </Box>

      {movie.videos && movie.videos.length > 0 && (
        <Box px="var(--cine-gutter)" mt="var(--cine-row-gap)">
          <Title order={2} mb="lg" style={{ fontFamily: "var(--font-display)" }}>
            Trailers &amp; More
          </Title>
          <MovieVideos movieId={movieId} videos={movie.videos} compact />
        </Box>
      )}

      <Box px="var(--cine-gutter)" mt="var(--cine-row-gap)">
        {similarMovies && similarMovies.length > 0 && (
          <SimilarMoviesRow
            title="More Like This"
            movies={similarMovies.map((item) => ({
              id: item.id,
              title: item.title,
              poster: tmdbImage.poster(item.poster_path, "w342") ?? undefined,
              rating: item.vote_average,
              year: item.release_date?.slice(0, 4) || "—",
            }))}
          />
        )}
        {recommendations && recommendations.length > 0 && (
          <SimilarMoviesRow
            title="Recommendations"
            movies={recommendations.map((item) => ({
              id: item.id,
              title: item.title,
              poster: tmdbImage.poster(item.poster_path, "w342") ?? undefined,
              rating: item.vote_average,
              year: item.release_date?.slice(0, 4) || "—",
            }))}
          />
        )}
      </Box>

      <Box px="var(--cine-gutter)" mt="var(--cine-row-gap)" ref={reviewRef}>
        <Title order={2} mb="lg" style={{ fontFamily: "var(--font-display)" }}>
          Reviews
        </Title>
        <ReviewsTab
          reviews={reviewsContent}
          writeReview={writeReviewSection}
          stats={{
            average: avgRating,
            total: reviews.length,
            distribution: reviewDistribution,
          }}
        />
      </Box>

      {facts.length > 0 && (
        <Box px="var(--cine-gutter)" mt="var(--cine-row-gap)">
          <Title order={2} mb="lg" style={{ fontFamily: "var(--font-display)" }}>
            Trivia
          </Title>
          <TriviaTab facts={facts} />
        </Box>
      )}

      {(backdrops.length > 0 || posters.length > 0) && (
        <Box px="var(--cine-gutter)" mt="var(--cine-row-gap)" pb={64}>
          <Title order={2} mb="lg" style={{ fontFamily: "var(--font-display)" }}>
            Photos
          </Title>
          <MediaTab
            backdrops={backdrops}
            posters={posters}
            kind="movie"
            movieId={movieId}
          />
        </Box>
      )}

      {signInModal}
    </Box>
  );
}

function formatTimeAgo(dateStr: string): string {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
