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
  Menu,
  Modal,
  Paper,
  ScrollArea,
  Stack,
  Text,
  Textarea,
  Title,
  Tooltip,
} from "@mantine/core";
import {
  Bookmark,
  ChevronRight,
  ExternalLink,
  Heart,
  PlayCircle,
  Send,
  Share2,
  Star,
} from "lucide-react";
import Link from "next/link";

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
import type { TMDBMovieImage } from "@/lib/tmdb/types";
import { useXp } from "@/components/xp/XpProvider";
import { NextWatchCard } from "@/components/next-watch/NextWatchCard";
import { useMovieDetail } from "@/lib/queries/movies";
import { useUserMovieEntry } from "@/lib/queries/diary";
import { useFriends } from "@/lib/queries/friends";
import { useAddUserMovie, useDeleteUserMovie, useSubmitReview, useSendRecommendation } from "@/lib/queries/mutations";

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

  const updateMovieStatus = useCallback(
    (newStatus: "plan_to_watch" | "watching" | "watched") => {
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
    [movieId, addMovieMutation, triggerXpGain, fetchNextWatch],
  );

  const removeMovieFromList = useCallback(() => {
    deleteMovieMutation.mutate(movieId);
  }, [movieId, deleteMovieMutation]);

  const openRecommend = () => setRecommendOpen(true);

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
  }, [reviewText, rating, movieId, id, submitReviewMutation, triggerXpGain, fetchNextWatch, loadReviews]);

  const isPending = addMovieMutation.isPending || deleteMovieMutation.isPending;
  const isRecommending = sendRecommendationMutation.isPending;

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
  const certification = getUSCertification(movie.releaseDates || []);
  const collection = movie.belongs_to_collection;
  const hasBudget = movie.budget > 0;
  const hasRevenue = movie.revenue > 0;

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
                  {certification && (
                    <>
                      <Text size="sm" c="dimmed">·</Text>
                      <Badge variant="outline" radius="sm" size="sm" color="gray">{certification}</Badge>
                    </>
                  )}
                  {movie.runtime > 0 && (
                    <>
                      <Text size="sm" c="dimmed">·</Text>
                      <Text size="sm">{formatRuntime(movie.runtime)}</Text>
                    </>
                  )}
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
                    variant="filled"
                    radius="xl"
                    leftSection={<PlayCircle size={16} />}
                  >
                    Watch Now
                  </Button>
                  <Menu shadow="md" width={200}>
                    <Menu.Target>
                      <Button
                        variant="filled"
                        color={userEntry ? "violet" : undefined}
                        radius="xl"
                        leftSection={<Bookmark size={16} />}
                        loading={isPending}
                      >
                        {userEntry
                          ? userEntry.status === "plan_to_watch"
                            ? "Watchlist"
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
                        Watchlist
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

      {showNextWatch && nextWatchRecs.length > 0 && (
        <Box maw={1280} mx="auto" px="md" pt="xl">
          <NextWatchCard
            sourceTitle={movie.title}
            recommendations={nextWatchRecs}
            onDismiss={() => setShowNextWatch(false)}
          />
        </Box>
      )}

      <Box maw={1280} mx="auto" px="md" py="xl">
        <Stack>
          <Box mb="xl">
            <Text fw={600} size="lg" mb="sm">Synopsis</Text>
            <Text c="dimmed" style={{ lineHeight: 1.7 }}>
              {movie.overview || "No overview available."}
            </Text>
            {director && (
              <Text
                component={Link}
                href={`/person/${director.id}`}
                size="sm"
                c="cineSphereViolet"
                mt="xs"
                style={{ cursor: "pointer", textDecoration: "none" }}
              >
                Directed by {director.name}
              </Text>
            )}
          </Box>

          {collection && (
            <Paper
              p="md"
              radius="md"
              mb="xl"
              style={{
                background: "linear-gradient(135deg, var(--mantine-color-cineSphereDark-2) 0%, var(--mantine-color-cineSphereDark-1) 100%)",
                border: "1px solid var(--mantine-color-cineSphereDark-3)",
              }}
            >
              <Group gap="md">
                {collection.poster_path && (
                  <Image
                    src={tmdbImage.poster(collection.poster_path, "w92")}
                    alt={collection.name}
                    w={60}
                    h={90}
                    radius="md"
                    style={{ objectFit: "cover", flexShrink: 0 }}
                  />
                )}
                <Box style={{ flex: 1 }}>
                  <Text size="xs" c="dimmed" tt="uppercase" fw={600}>Part of a Collection</Text>
                  <Text fw={600} size="lg">{collection.name}</Text>
                </Box>
                <Button
                  variant="subtle"
                  radius="xl"
                  rightSection={<ChevronRight size={16} />}
                  component="a"
                  href={`/collections/${collection.id}`}
                >
                  View Collection
                </Button>
              </Group>
            </Paper>
          )}

          {(hasBudget || hasRevenue) && (
            <Box mb="xl">
              <Text fw={600} size="lg" mb="sm">Box Office</Text>
              <Group gap="md">
                {hasBudget && (
                  <Paper p="md" radius="md" style={{ flex: 1, background: "var(--mantine-color-cineSphereDark-2)", minWidth: 180 }}>
                    <Text size="xs" c="dimmed" tt="uppercase" fw={600}>Budget</Text>
                    <Text fw={700} size="xl" mt={4}>{formatCurrency(movie.budget)}</Text>
                  </Paper>
                )}
                {hasRevenue && (
                  <Paper p="md" radius="md" style={{ flex: 1, background: "var(--mantine-color-cineSphereDark-2)", minWidth: 180 }}>
                    <Text size="xs" c="dimmed" tt="uppercase" fw={600}>Revenue</Text>
                    <Text fw={700} size="xl" mt={4}>{formatCurrency(movie.revenue)}</Text>
                  </Paper>
                )}
              </Group>
            </Box>
          )}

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
                      <Link href={`/person/${actor.id}`} style={{ textDecoration: "none" }}>
                        <Image src={tmdbImage.profile(actor.profile_path) ?? ""} alt={actor.name} w={72} h={72} radius="xl" style={{ objectFit: "cover", margin: "0 auto" }} />
                        <Text size="xs" fw={500} mt={4} lineClamp={1}>{actor.name}</Text>
                      </Link>
                      <Text size="xs" c="dimmed" lineClamp={1}>{actor.character}</Text>
                    </Box>
                  ))}
                </Group>
              </ScrollArea>
            </Box>
          )}

          {movie.production_companies && movie.production_companies.length > 0 && (
            <Box mb="xl">
              <Text fw={600} size="lg" mb="sm">Production</Text>
              <Group gap="md">
                {movie.production_companies.map((company: TMDBProductionCompany) => (
                  <Paper
                    key={company.id}
                    p="md"
                    radius="md"
                    style={{
                      background: "var(--mantine-color-cineSphereDark-2)",
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      flex: "0 0 auto",
                    }}
                  >
                    {company.logo_path ? (
                      <Image
                        src={tmdbImage.logo(company.logo_path)}
                        alt={company.name}
                        h={28}
                        w="auto"
                        style={{ objectFit: "contain" }}
                        fallbackSrc="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='28'%3E%3Crect fill='%23333' width='40' height='28' rx='4'/%3E%3C/svg%3E"
                      />
                    ) : (
                      <Box style={{ width: 40, height: 28, background: "var(--mantine-color-cineSphereDark-3)", borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Text size="xs" c="dimmed">{company.name.charAt(0)}</Text>
                      </Box>
                    )}
                    <Box>
                      <Text size="sm" fw={500}>{company.name}</Text>
                      <Text size="xs" c="dimmed">{company.origin_country}</Text>
                    </Box>
                  </Paper>
                ))}
              </Group>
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
              {movie.original_title !== movie.title && (
                <Box>
                  <Text size="sm" c="dimmed">Original Title</Text>
                  <Text size="sm">{movie.original_title}</Text>
                </Box>
              )}
              {movie.release_date && (
                <Box>
                  <Text size="sm" c="dimmed">Release Date</Text>
                  <Text size="sm">{new Date(movie.release_date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</Text>
                </Box>
              )}
              {movie.spoken_languages && movie.spoken_languages.length > 0 && (
                <Box>
                  <Text size="sm" c="dimmed">Spoken Languages</Text>
                  <Text size="sm">{movie.spoken_languages.map((l) => l.english_name).join(", ")}</Text>
                </Box>
              )}
              {movie.production_countries && movie.production_countries.length > 0 && (
                <Box>
                  <Text size="sm" c="dimmed">Countries</Text>
                  <Text size="sm">{movie.production_countries.map((c) => c.name).join(", ")}</Text>
                </Box>
              )}
              {movie.popularity > 0 && (
                <Box>
                  <Text size="sm" c="dimmed">Popularity</Text>
                  <Text size="sm">{Math.round(movie.popularity)}</Text>
                </Box>
              )}
            </Box>
          </Box>

          {movie.keywords && movie.keywords.length > 0 && (
            <Box mb="xl">
              <Text fw={600} size="lg" mb="sm">Keywords</Text>
              <Group gap={4}>
                {movie.keywords.map((kw: TMDBKeyword) => (
                  <Badge key={kw.id} variant="filled" radius="xl" size="sm" color="violet">
                    {kw.name}
                  </Badge>
                ))}
              </Group>
            </Box>
          )}

          {movie.watchProviders && Object.keys(movie.watchProviders).length > 0 && (
            <Box mb="xl">
              <Text fw={600} size="lg" mb="sm">Where to Watch</Text>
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
          )}

          {(movie.externalIds?.imdb_id || movie.homepage) && (
            <Box mb="xl">
              <Text fw={600} size="lg" mb="sm">Links</Text>
              <Group gap="sm">
                {movie.externalIds?.imdb_id && (
                  <Button
                    component="a"
                    href={`https://www.imdb.com/title/${movie.externalIds.imdb_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outline"
                    radius="xl"
                    size="sm"
                    leftSection={<ExternalLink size={14} />}
                  >
                    IMDb
                  </Button>
                )}
                {movie.homepage && (
                  <Button
                    component="a"
                    href={movie.homepage}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outline"
                    radius="xl"
                    size="sm"
                    leftSection={<ExternalLink size={14} />}
                  >
                    Official Website
                  </Button>
                )}
              </Group>
            </Box>
          )}

          {factsLoading ? (
            <Box mb="xl">
              <SkeletonBar width={30} />
              <Box mt="sm"><SkeletonBar width={90} /></Box>
            </Box>
          ) : facts.length > 0 ? (
            <Box mb="xl">
              <Group justify="space-between" mb="sm">
                <Text fw={600} size="lg">Facts & Trivia</Text>
                <Text size="xs" c="dimmed">via Wikipedia</Text>
              </Group>
              <Stack gap="md">
                {facts.map((fact) => (
                  <Paper
                    key={fact.id}
                    p="md"
                    radius="md"
                    style={{ background: "var(--mantine-color-cineSphereDark-2)" }}
                  >
                    <Group gap="xs" mb="xs">
                      <Badge variant="light" radius="xl" size="sm" color="violet">
                        {fact.type.replace(/_/g, " ")}
                      </Badge>
                    </Group>
                    <Text fw={600} size="sm" mb={4}>{fact.heading}</Text>
                    <Text size="sm" c="dimmed" style={{ lineHeight: 1.7 }}>
                      {fact.content.slice(0, 600)}
                      {fact.content.length > 600 && "..."}
                    </Text>
                  </Paper>
                ))}
              </Stack>
            </Box>
          ) : null}

          {!loading && movie?.videos && movie.videos.length > 0 && (
            <MovieVideos movieId={movieId} videos={movie.videos} compact />
          )}

          {!mediaLoading && (backdrops.length > 0 || posters.length > 0) && (
            <MediaGallery
              movieId={movieId}
              backdrops={backdrops}
              posters={posters}
              compact
              kind="movie"
            />
          )}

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
          </Box>
        </Stack>
      </Box>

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
