"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Box,
  Text,
  Image,
  Loader,
  SimpleGrid,
  Group,
  ActionIcon,
  Tooltip,
  Skeleton,
  Tabs,
} from "@mantine/core";
import {
  ChevronLeft,
  Star,
  Play,
  RefreshCw,
  Search,
  Clapperboard,
  Clock,
  MessageCircle,
} from "lucide-react";
import { GENRES } from "@/lib/tmdb/genres";
import { ReviewsFeedTab } from "@/components/feed/ReviewsFeedTab";

/* ---------- types ---------- */

interface Movie {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  release_date: string;
  vote_average: number;
  genre_ids: number[];
}

interface ReviewVideo {
  videoId: string;
  title: string;
  description: string;
  channelTitle: string;
  channelId: string;
  thumbnailUrl: string;
  publishedAt: string;
}

/* ---------- helpers ---------- */

function extractYear(date: string): string {
  return date?.slice(0, 4) || "";
}

function genreNames(ids: number[]): string {
  return ids
    .map((id) => GENRES.find((g) => g.id === id)?.name)
    .filter(Boolean)
    .slice(0, 3)
    .join(" · ");
}

function timeAgo(date: string): string {
  const diff = Date.now() - new Date(date).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

/* ---------- component ---------- */

export default function ReviewsPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [movieError, setMovieError] = useState<string | null>(null);

  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [videos, setVideos] = useState<ReviewVideo[]>([]);
  const [videosLoading, setVideosLoading] = useState(false);
  const [videosError, setVideosError] = useState<string | null>(null);
  const [youtubeKeyMissing, setYoutubeKeyMissing] = useState(false);
  const [youtubeKeyBlocked, setYoutubeKeyBlocked] = useState(false);
  const [youtubeApiNotEnabled, setYoutubeApiNotEnabled] = useState(false);
  const [youtubeProjectId, setYoutubeProjectId] = useState<string | null>(null);
  const [playingVideo, setPlayingVideo] = useState<ReviewVideo | null>(null);

  const videoListRef = useRef<HTMLDivElement>(null);

  /* ---- fetch popular movies ---- */
  useEffect(() => {
    setLoading(true);
    fetch("/api/youtube-reviews")
      .then((r) => r.json())
      .then((json) => {
        if (json.error) {
          setMovieError(json.error);
        } else {
          setMovies(json.data || []);
        }
        setLoading(false);
      })
      .catch(() => {
        setMovieError("Failed to load movies");
        setLoading(false);
      });
  }, []);

  /* ---- open movie: fetch reviews ---- */
  const openMovie = useCallback((movie: Movie) => {
    setSelectedMovie(movie);
    setPlayingVideo(null);
    setVideos([]);
    setVideosError(null);
    setYoutubeKeyMissing(false);
    setYoutubeKeyBlocked(false);
    setYoutubeApiNotEnabled(false);
    setYoutubeProjectId(null);
    setVideosLoading(true);

    const year = extractYear(movie.release_date);
    fetch(
      `/api/youtube-reviews?movieId=${movie.id}&movieTitle=${encodeURIComponent(movie.title)}&year=${year}`,
    )
      .then((r) => r.json())
      .then((json) => {
        setVideosLoading(false);
        if (json.error) {
          if (json.code === "API_NOT_ENABLED") {
            setYoutubeApiNotEnabled(true);
            setYoutubeProjectId(json.projectId || null);
          } else if (json.error.includes("restricted")) {
            setYoutubeKeyBlocked(true);
          } else if (json.error.includes("API key")) {
            setYoutubeKeyMissing(true);
          } else {
            setVideosError(json.error);
          }
        } else {
          setVideos(json.data || []);
        }
      })
      .catch(() => {
        setVideosLoading(false);
        setVideosError("Failed to load reviews");
      });
  }, []);

  const closeMovie = useCallback(() => {
    setSelectedMovie(null);
    setPlayingVideo(null);
    setVideos([]);
  }, []);

  const refreshVideos = useCallback(() => {
    if (!selectedMovie) return;
    openMovie(selectedMovie);
  }, [selectedMovie, openMovie]);

  /* ---- search (immediate, no debounce — matches /search page) ---- */
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Movie[] | null>(null);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults(null);
      setSearching(false);
      return;
    }
    setSearching(true);
    fetch(`/api/movies?query=${encodeURIComponent(searchQuery.trim())}`)
      .then((r) => r.json())
      .then((json) => {
        setSearchResults(json.data || []);
        setSearching(false);
      })
      .catch(() => {
        setSearchResults([]);
        setSearching(false);
      });
  }, [searchQuery]);

  const clearSearch = useCallback(() => {
    setSearchQuery("");
    setSearchResults(null);
    setSearching(false);
  }, []);

  const displayMovies = searchResults ?? movies;

  /* ---- tabs ---- */
  const [activeTab, setActiveTab] = useState("youtuber");

  return (
    <Box mih="100dvh" style={{ background: "var(--mantine-color-body)" }}>
      <Tabs value={activeTab} onChange={(v) => setActiveTab(v || "youtuber")}>
        <Box px="var(--cine-gutter)" pt="md" pb={0}>
          <Tabs.List grow>
            <Tabs.Tab
              value="youtuber"
              leftSection={<Clapperboard size={16} />}
            >
              YouTuber Reviews
            </Tabs.Tab>
            <Tabs.Tab
              value="community"
              leftSection={<MessageCircle size={16} />}
            >
              Community
            </Tabs.Tab>
          </Tabs.List>
        </Box>

        {/* ── YouTuber Reviews tab ── */}
        <Tabs.Panel value="youtuber">
          {!selectedMovie ? (
            <>
              {/* search input */}
              <Box px="var(--cine-gutter)" pt="sm" pb="sm">
                <Box
                  style={{
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <Search
                    size={16}
                    style={{
                      position: "absolute",
                      left: 12,
                      zIndex: 1,
                      color: "var(--mantine-color-dimmed)",
                      pointerEvents: "none",
                    }}
                  />
                  <Box
                    component="input"
                    placeholder="Search any movie..."
                    value={searchQuery}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setSearchQuery(e.currentTarget.value)
                    }
                    style={{
                      width: "100%",
                      height: 40,
                      padding: "0 36px",
                      borderRadius: 20,
                      border: "1px solid var(--mantine-color-dark-4)",
                      background: "var(--mantine-color-dark-6)",
                      color: "var(--mantine-color-text)",
                      fontSize: 14,
                      outline: "none",
                    }}
                  />
                  {searchQuery && (
                    <Box
                      component="button"
                      onClick={clearSearch}
                      style={{
                        position: "absolute",
                        right: 8,
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "var(--mantine-color-dimmed)",
                        padding: 4,
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M18 6L6 18M6 6l12 12" />
                      </svg>
                    </Box>
                  )}
                  {searching && (
                    <Box
                      style={{
                        position: "absolute",
                        right: searchQuery ? 36 : 8,
                        pointerEvents: "none",
                      }}
                    >
                      <Loader size="xs" color="violet" />
                    </Box>
                  )}
                </Box>
              </Box>

              {/* movie grid */}
              <Box px="var(--cine-gutter)" pb="xl">
                {loading ? (
                  <SimpleGrid
                    cols={{ base: 2, xs: 3, sm: 4, md: 5, lg: 6 }}
                    spacing="md"
                  >
                    {Array.from({ length: 18 }).map((_, i) => (
                      <Skeleton key={i} height={260} radius="md" />
                    ))}
                  </SimpleGrid>
                ) : movieError ? (
                  <Text ta="center" c="dimmed" py="xl">
                    {movieError}
                  </Text>
                ) : searchResults !== null && searchResults.length === 0 ? (
                  <Box py="xl" ta="center">
                    <Search size={32} style={{ color: "var(--mantine-color-dimmed)", margin: "0 auto 8px" }} />
                    <Text size="sm" c="dimmed">
                      No movies found for &ldquo;{searchQuery}&rdquo;
                    </Text>
                  </Box>
                ) : (
                  <SimpleGrid
                    cols={{ base: 2, xs: 3, sm: 4, md: 5, lg: 6 }}
                    spacing="md"
                  >
                    {displayMovies.map((movie) => (
                      <Box
                        key={movie.id}
                        onClick={() => openMovie(movie)}
                        style={{
                          position: "relative",
                          borderRadius: 12,
                          overflow: "hidden",
                          cursor: "pointer",
                          aspectRatio: "2 / 3",
                          background: "var(--mantine-color-dark-6)",
                          transition: "transform 0.2s, box-shadow 0.2s",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = "scale(1.03)";
                          e.currentTarget.style.boxShadow =
                            "0 8px 30px rgba(0,0,0,0.5)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = "scale(1)";
                          e.currentTarget.style.boxShadow = "none";
                        }}
                      >
                        {movie.poster_path ? (
                          <Image
                            src={`https://image.tmdb.org/t/p/w342${movie.poster_path}`}
                            alt={movie.title}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                            }}
                          />
                        ) : (
                          <Box
                            style={{
                              width: "100%",
                              height: "100%",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "var(--mantine-color-dimmed)",
                              fontSize: 12,
                              padding: 8,
                              textAlign: "center",
                            }}
                          >
                            {movie.title}
                          </Box>
                        )}

                        {/* bottom gradient + info */}
                        <Box
                          style={{
                            position: "absolute",
                            bottom: 0,
                            left: 0,
                            right: 0,
                            padding: "8px 6px 6px",
                            background:
                              "linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.3) 60%, transparent 100%)",
                          }}
                        >
                          <Text
                            size="xs"
                            fw={600}
                            c="white"
                            lineClamp={2}
                            style={{ lineHeight: 1.3 }}
                          >
                            {movie.title}
                          </Text>
                          <Group gap={4} mt={2}>
                            <Text size="10px" c="gray.4">
                              {extractYear(movie.release_date)}
                            </Text>
                            {movie.vote_average > 0 && (
                              <>
                                <Star size={10} fill="#f59e0b" color="#f59e0b" />
                                <Text size="10px" c="yellow.5" fw={600}>
                                  {movie.vote_average.toFixed(1)}
                                </Text>
                              </>
                            )}
                          </Group>
                        </Box>

                        {/* play overlay on hover */}
                        <Box
                          style={{
                            position: "absolute",
                            inset: 0,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            opacity: 0,
                            transition: "opacity 0.2s",
                            background: "rgba(0,0,0,0.3)",
                          }}
                          className="poster-play-overlay"
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.opacity = "1")
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.opacity = "0")
                          }
                        >
                          <Box
                            style={{
                              width: 48,
                              height: 48,
                              borderRadius: "50%",
                              background: "rgba(239,68,68,0.9)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Play size={22} fill="white" color="white" />
                          </Box>
                        </Box>
                      </Box>
                    ))}
                  </SimpleGrid>
                )}
              </Box>
            </>
          ) : (
            /* movie detail / video browser view */
            <Box ref={videoListRef}>
              {/* backdrop header */}
              <Box
                style={{
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                {selectedMovie.backdrop_path && (
                  <Box
                    style={{
                      position: "absolute",
                      inset: 0,
                      height: 220,
                    }}
                  >
                    <Image
                      src={`https://image.tmdb.org/t/p/w1280${selectedMovie.backdrop_path}`}
                      alt=""
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                    <Box
                      style={{
                        position: "absolute",
                        inset: 0,
                        background:
                          "linear-gradient(to bottom, rgba(0,0,0,0.6) 0%, var(--mantine-color-body) 100%)",
                      }}
                    />
                  </Box>
                )}

                {/* top bar */}
                <Box
                  style={{
                    position: "relative",
                    zIndex: 2,
                    padding: "12px 16px",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <ActionIcon
                    variant="subtle"
                    color="white"
                    onClick={closeMovie}
                    size="lg"
                    style={{
                      background: "rgba(0,0,0,0.3)",
                      backdropFilter: "blur(8px)",
                    }}
                  >
                    <ChevronLeft size={22} />
                  </ActionIcon>
                  <Text
                    fw={600}
                    size="sm"
                    c="white"
                    style={{ textShadow: "0 1px 4px rgba(0,0,0,0.6)" }}
                  >
                    YouTuber Reviews
                  </Text>
                </Box>

                {/* movie info */}
                <Box
                  style={{
                    position: "relative",
                    zIndex: 2,
                    padding: "0 16px 16px",
                    display: "flex",
                    gap: 12,
                    alignItems: "flex-end",
                  }}
                >
                  {/* poster */}
                  <Box
                    style={{
                      width: 80,
                      height: 120,
                      borderRadius: 8,
                      overflow: "hidden",
                      flexShrink: 0,
                      boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
                    }}
                  >
                    {selectedMovie.poster_path ? (
                      <Image
                        src={`https://image.tmdb.org/t/p/w185${selectedMovie.poster_path}`}
                        alt={selectedMovie.title}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    ) : (
                      <Box
                        style={{
                          width: "100%",
                          height: "100%",
                          background: "var(--mantine-color-dark-6)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 10,
                          color: "var(--mantine-color-dimmed)",
                          padding: 4,
                          textAlign: "center",
                        }}
                      >
                        {selectedMovie.title}
                      </Box>
                    )}
                  </Box>

                  {/* title + meta */}
                  <Box style={{ flex: 1, minWidth: 0 }}>
                    <Text
                      size="lg"
                      fw={700}
                      c="white"
                      style={{
                        fontFamily: "var(--font-display)",
                        textShadow: "0 2px 8px rgba(0,0,0,0.6)",
                        lineHeight: 1.2,
                      }}
                    >
                      {selectedMovie.title}
                    </Text>
                    <Group gap={6} mt={4}>
                      <Text size="xs" c="gray.4">
                        {extractYear(selectedMovie.release_date)}
                      </Text>
                      {selectedMovie.vote_average > 0 && (
                        <>
                          <Star size={12} fill="#f59e0b" color="#f59e0b" />
                          <Text size="xs" c="yellow.5" fw={600}>
                            {selectedMovie.vote_average.toFixed(1)}
                          </Text>
                        </>
                      )}
                    </Group>
                    <Text size="10px" c="gray.5" mt={2} lineClamp={1}>
                      {genreNames(selectedMovie.genre_ids)}
                    </Text>
                  </Box>
                </Box>
              </Box>

              {/* video player (when a review is selected) */}
              {playingVideo && (
                <Box
                  style={{
                    position: "relative",
                    width: "100%",
                    aspectRatio: "16 / 9",
                    background: "#000",
                  }}
                >
                  <iframe
                    src={`https://www.youtube.com/embed/${playingVideo.videoId}?autoplay=1&controls=1&rel=0`}
                    style={{
                      width: "100%",
                      height: "100%",
                      border: "none",
                    }}
                    allow="autoplay; encrypted-media"
                    allowFullScreen
                  />
                </Box>
              )}

              {/* content area */}
              <Box px="var(--cine-gutter)" pb="xl">
                {/* header row */}
                <Group justify="space-between" mt="md" mb="sm">
                  <Group gap={6}>
                    <Search size={16} color="var(--mantine-color-dimmed)" />
                    <Text size="sm" c="dimmed">
                      {videos.length > 0
                        ? `${videos.length} review${videos.length === 1 ? "" : "s"} found`
                        : "YouTube reviews"}
                    </Text>
                  </Group>

                  {!youtubeKeyMissing && !youtubeKeyBlocked && !youtubeApiNotEnabled && (
                    <Tooltip label="Refresh">
                      <ActionIcon
                        variant="subtle"
                        color="gray"
                        onClick={refreshVideos}
                        loading={videosLoading}
                      >
                        <RefreshCw size={16} />
                      </ActionIcon>
                    </Tooltip>
                  )}
                </Group>

                {/* content */}
                {youtubeApiNotEnabled ? (
                  <Box py="xl" style={{ textAlign: "center" }}>
                    <Clapperboard size={40} color="#ef4444" style={{ margin: "0 auto 12px" }} />
                    <Text fw={600} size="md" mb={4}>YouTube Data API not enabled</Text>
                    <Text size="sm" c="dimmed" mb="md">
                      Enable the YouTube Data API v3 for your Google Cloud project to see YouTuber reviews:
                    </Text>
                    <Text
                      component="a"
                      href={`https://console.developers.google.com/apis/api/youtube.googleapis.com/overview?project=${youtubeProjectId || "your-project"}`}
                      target="_blank"
                      style={{
                        display: "inline-block",
                        background: "var(--mantine-color-violet-6)",
                        color: "white",
                        borderRadius: 8,
                        padding: "10px 20px",
                        fontWeight: 600,
                        fontSize: 14,
                        textDecoration: "none",
                      }}
                    >
                      Enable YouTube Data API
                    </Text>
                    <Text size="xs" c="dimmed" mt="md">Once enabled, wait a few minutes then try again.</Text>
                  </Box>
                ) : youtubeKeyBlocked ? (
                  <Box py="xl" style={{ textAlign: "center" }}>
                    <Clapperboard size={40} color="#ef4444" style={{ margin: "0 auto 12px" }} />
                    <Text fw={600} size="md" mb={4}>YouTube API key restricted</Text>
                    <Text size="sm" c="dimmed" mb="md">
                      Your YouTube API key has restrictions that block the YouTube Data API. Update your key in Google Cloud Console:
                    </Text>
                    <Text
                      component="a"
                      href="https://console.cloud.google.com/apis/credentials"
                      target="_blank"
                      style={{
                        display: "inline-block",
                        background: "var(--mantine-color-violet-6)",
                        color: "white",
                        borderRadius: 8,
                        padding: "10px 20px",
                        fontWeight: 600,
                        fontSize: 14,
                        textDecoration: "none",
                      }}
                    >
                      Edit API Key Restrictions
                    </Text>
                    <Text size="xs" c="dimmed" mt="md">
                      Under &ldquo;API restrictions&rdquo;, select &ldquo;YouTube Data API
                      v3&rdquo; or set to &ldquo;None&rdquo;.
                    </Text>
                  </Box>
                ) : youtubeKeyMissing ? (
                  <Box py="xl" style={{ textAlign: "center" }}>
                    <Clapperboard size={40} color="#ef4444" style={{ margin: "0 auto 12px" }} />
                    <Text fw={600} size="md" mb={4}>YouTube API key required</Text>
                    <Text size="sm" c="dimmed" mb="md">
                      To see YouTuber reviews, add your YouTube Data API key to the <code>.env</code> file:
                    </Text>
                    <Box
                      style={{
                        background: "var(--mantine-color-dark-6)",
                        borderRadius: 8,
                        padding: "10px 16px",
                        display: "inline-block",
                        fontFamily: "monospace",
                        fontSize: 13,
                        color: "var(--mantine-color-violet-4)",
                      }}
                    >
                      YOUTUBE_API_KEY=your_key_here
                    </Box>
                    <Text size="xs" c="dimmed" mt="md">
                      Get a free key at{" "}
                      <Text component="a" href="https://console.cloud.google.com/apis/credentials" target="_blank" c="violet.4" style={{ textDecoration: "underline" }}>
                        Google Cloud Console
                      </Text>
                    </Text>
                  </Box>
                ) : videosLoading ? (
                  <Box py="xl" ta="center">
                    <Loader color="violet" />
                    <Text size="sm" c="dimmed" mt="sm">Searching YouTube for reviews...</Text>
                  </Box>
                ) : videosError ? (
                  <Box py="xl" ta="center">
                    <Text size="sm" c="red">{videosError}</Text>
                  </Box>
                ) : videos.length === 0 ? (
                  <Box py="xl" ta="center">
                    <Search size={32} color="var(--mantine-color-dimmed)" />
                    <Text size="sm" c="dimmed" mt="sm">No review videos found for this movie</Text>
                  </Box>
                ) : (
                  <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
                    {videos.map((video) => {
                      const isPlaying = playingVideo?.videoId === video.videoId;
                      return (
                        <Box
                          key={video.videoId}
                          onClick={() => setPlayingVideo(isPlaying ? null : video)}
                          style={{
                            borderRadius: 12,
                            overflow: "hidden",
                            cursor: "pointer",
                            background: "var(--mantine-color-dark-6)",
                            border: isPlaying ? "2px solid var(--mantine-color-violet-6)" : "2px solid transparent",
                            transition: "border-color 0.2s, transform 0.15s",
                          }}
                          onMouseEnter={(e) => { if (!isPlaying) e.currentTarget.style.transform = "translateY(-2px)"; }}
                          onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; }}
                        >
                          <Box style={{ position: "relative", aspectRatio: "16 / 9", background: "#000" }}>
                            <Image src={video.thumbnailUrl} alt={video.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                            <Box
                              style={{
                                position: "absolute",
                                inset: 0,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                background: isPlaying ? "rgba(99,102,241,0.2)" : "rgba(0,0,0,0.15)",
                                transition: "background 0.2s",
                              }}
                            >
                              <Box
                                style={{
                                  width: 40,
                                  height: 40,
                                  borderRadius: "50%",
                                  background: isPlaying ? "rgba(99,102,241,0.9)" : "rgba(239,68,68,0.9)",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                <Play size={18} fill="white" color="white" />
                              </Box>
                            </Box>
                          </Box>
                          <Box p="xs">
                            <Text size="xs" c="gray.5" mb={2}>{video.channelTitle}</Text>
                            <Text size="sm" fw={500} c="white" lineClamp={2} style={{ lineHeight: 1.3 }}>{video.title}</Text>
                            <Group gap={6} mt={4}>
                              <Clock size={10} color="var(--mantine-color-dimmed)" />
                              <Text size="10px" c="dimmed">{timeAgo(video.publishedAt)}</Text>
                            </Group>
                          </Box>
                        </Box>
                      );
                    })}
                  </SimpleGrid>
                )}
              </Box>
            </Box>
          )}
        </Tabs.Panel>

        {/* ── Community Reviews tab ── */}
        <Tabs.Panel value="community">
          <Box px="var(--cine-gutter)" pt="md" pb="xl">
            <ReviewsFeedTab />
          </Box>
        </Tabs.Panel>
      </Tabs>
    </Box>
  );
}
