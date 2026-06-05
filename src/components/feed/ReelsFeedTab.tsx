"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  ActionIcon,
  Box,
  Text,
  Image,
  Loader,
  Tooltip,
  Paper,
  Group,
  Stack,
  ScrollArea,
  SimpleGrid,
  Anchor,
  Badge,
  useMantineTheme,
} from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import {
  Heart,
  MessageCircle,
  Share2,
  Info,
  Volume2,
  VolumeX,
  ChevronRight,
  X,
  Clapperboard,
  Maximize,
} from "lucide-react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/queries/client";
import { useSidebar } from "@/components/layout/SidebarContext";
import { loadYouTubeAPI } from "@/lib/youtube/player";

/* ───────── Types ───────── */

interface ReelItem {
  id: string;
  trailerKey: string;
  trailerName: string | null;
  movieId: number;
  movieTitle: string;
  moviePoster: string | null;
  movieBackdrop: string | null;
  caption: string | null;
  likes: number;
}

interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

interface CrewMember {
  id: number;
  name: string;
  job: string;
}

interface CreditsData {
  cast: CastMember[];
  crew: CrewMember[];
}

/* ───────── Helpers ───────── */

const IMG_BASE = "https://image.tmdb.org/t/p";

function profileImg(path: string | null, size = "w185") {
  return path ? `${IMG_BASE}/${size}${path}` : null;
}

function posterImg(path: string | null, size = "w185") {
  return path ? `${IMG_BASE}/${size}${path}` : null;
}

/* ───────── Component ───────── */

export function ReelsFeedTab() {
  const [reels, setReels] = useState<ReelItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showInfo, setShowInfo] = useState(false);
  const [muted, setMuted] = useState(true);
  const [creditsMap, setCreditsMap] = useState<Record<number, CreditsData>>({});
  const [creditsSheetOpen, setCreditsSheetOpen] = useState(false);
  const [personSheetOpen, setPersonSheetOpen] = useState(false);
  const [personData, setPersonData] = useState<any>(null);
  const [fetchedMovies, setFetchedMovies] = useState<Set<number>>(new Set());
  const [playerOpen, setPlayerOpen] = useState<{
    videoKey: string;
    movieId: number;
    movieTitle: string;
  } | null>(null);
  const [similarMovies, setSimilarMovies] = useState<any[]>([]);
  // similarLoading derived from useQuery below
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [overlayVisible, setOverlayVisible] = useState(true);
  const overlayTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const theme = useMantineTheme();
  const isDesktop = useMediaQuery(`(min-width: ${theme.breakpoints?.lg ?? "62em"})`);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const reelsContainerRef = useRef<HTMLDivElement>(null);

  const { desktopOpened } = useSidebar();
  const overlayOpacity = isDesktop && !overlayVisible ? 0 : 1;
  const overlayTrans = "opacity 0.35s ease";

  // Slide height — accounts for mobile footer via Mantine CSS var
  const ch = "calc(100dvh - var(--app-shell-footer-height, 0px))";

  const touchStartY = useRef(0);
  const playerOpenTimeRef = useRef(0);
  const reelPlayerRef = useRef<YT.Player | null>(null);
  const reelPlayerContainerRef = useRef<HTMLDivElement>(null);
  const modalPlayerContainerRef = useRef<HTMLDivElement>(null);
  const [seed] = useState(Math.floor(Math.random() * 100));
  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;
  const [apiReady, setApiReady] = useState(false);

  /* ── Load reels (page 1) ── */

  const { data: reelsData, isLoading: loading } = useQuery({
    queryKey: ["reels-feed", "page-1", seed],
    queryFn: () =>
      api<{ data: ReelItem[]; meta: { hasMore: boolean } }>(
        `/api/reels?page=1&seed=${seed}`,
      ),
    staleTime: 120_000,
    retry: 2,
  });

  useEffect(() => {
    if (!reelsData) return;
    setReels(reelsData.data || []);
    setHasMore(reelsData.meta?.hasMore ?? false);
    setPage(1);
  }, [reelsData]);

  /* ── Load YouTube IFrame API ── */

  useEffect(() => {
    loadYouTubeAPI()
      .then(() => setApiReady(true))
      .catch(() => {});
  }, []);

  /* ── Prefetch next page when near end ── */

  useEffect(() => {
    if (!hasMore || loadingMore || loading || reels.length === 0) return;
    if (currentIndex < reels.length - 3) return;

    setLoadingMore(true);
    const nextPage = page + 1;
    fetch(`/api/reels?page=${nextPage}&seed=${seed}`)
      .then((r) => r.json())
      .then((json) => {
        const newReels = json.data || [];
        if (newReels.length === 0) {
          setHasMore(false);
        } else {
          setReels((prev) => {
            const combined = [...prev, ...newReels];
            if (combined.length <= 12) return combined;
            const toRemove = combined.length - 12;
            setCurrentIndex((ci) => Math.max(0, ci - toRemove));
            return combined.slice(toRemove);
          });
          setHasMore(json.meta?.hasMore ?? false);
          setPage(nextPage);
        }
        setLoadingMore(false);
      })
      .catch(() => setLoadingMore(false));
  }, [currentIndex, reels.length, hasMore, loadingMore, loading]);

  /* ── Overlay fade on idle (desktop) ── */

  useEffect(() => {
    if (!isDesktop) {
      setOverlayVisible(true);
      return;
    }

    const resetTimer = () => {
      setOverlayVisible(true);
      if (overlayTimer.current) clearTimeout(overlayTimer.current);
      overlayTimer.current = setTimeout(() => {
        setOverlayVisible(false);
      }, 2000);
    };

    resetTimer();
    window.addEventListener("mousemove", resetTimer);
    window.addEventListener("mousedown", resetTimer);

    return () => {
      if (overlayTimer.current) clearTimeout(overlayTimer.current);
      window.removeEventListener("mousemove", resetTimer);
      window.removeEventListener("mousedown", resetTimer);
    };
  }, [currentIndex, isDesktop]);

  /* ── Fetch credits when slide changes ── */

  const currentReelId = reels[currentIndex]?.movieId;
  const shouldFetchCredits =
    currentReelId != null && !fetchedMovies.has(currentReelId);

  const { data: creditsResponse } = useQuery({
    queryKey: ["reels-credits", currentReelId],
    queryFn: () => api<{ data: { credits: CreditsData } }>(`/api/movies/${currentReelId}`),
    enabled: shouldFetchCredits,
    staleTime: 300_000,
    retry: 1,
  });

  useEffect(() => {
    if (!creditsResponse?.data?.credits || currentReelId == null) return;
    const credits = creditsResponse.data.credits;
    setCreditsMap((prev) => ({
      ...prev,
      [currentReelId]: {
        cast: (credits.cast || []).slice(0, 20),
        crew: credits.crew || [],
      },
    }));
    setFetchedMovies((prev) => new Set(prev).add(currentReelId));
  }, [creditsResponse, currentReelId]);

  /* ── Mute / Unmute via YouTube postMessage ── */

  const toggleMute = useCallback(() => {
    const player = reelPlayerRef.current;
    if (!player) return;
    if (muted) player.unMute();
    else player.mute();
    setMuted(!muted);
  }, [muted]);

  /* ── Fullscreen toggle for player modal ── */

  const togglePlayerFullscreen = useCallback(() => {
    const el = playerContainerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  /* ── Fullscreen toggle for reels view ── */

  const toggleReelFullscreen = useCallback(() => {
    const el = reelsContainerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  /* ── Navigation ── */

  const goTo = useCallback(
    (index: number) => {
      if (index < 0 || index >= reels.length) return;
      setCurrentIndex(index);
      setShowInfo(false);
    },
    [reels.length],
  );

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      const diff = touchStartY.current - e.changedTouches[0].clientY;
      if (Math.abs(diff) > 50) {
        if (diff > 0) goTo(currentIndex + 1);
        else goTo(currentIndex - 1);
      }
    },
    [currentIndex, goTo],
  );

  useEffect(() => {
    const handler = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > 30) {
        e.preventDefault();
        if (e.deltaY > 0) goTo(currentIndexRef.current + 1);
        else goTo(currentIndexRef.current - 1);
      }
    };
    window.addEventListener("wheel", handler, { passive: false });
    return () => window.removeEventListener("wheel", handler);
  }, [goTo]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") goTo(currentIndex + 1);
      if (e.key === "ArrowUp") goTo(currentIndex - 1);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [currentIndex, goTo]);

  /* ── Person Sheet ── */

  const [selectedPersonId, setSelectedPersonId] = useState<number | null>(null);

  const { data: personQueryData, isFetching: personLoading } = useQuery({
    queryKey: ["person-detail", selectedPersonId],
    queryFn: () => api<{ data: unknown }>(`/api/person/${selectedPersonId}`),
    enabled: selectedPersonId != null,
    staleTime: 300_000,
  });

  useEffect(() => {
    if (!personQueryData) return;
    setPersonData(personQueryData.data || null);
  }, [personQueryData]);

  const openPersonSheet = useCallback(
    (person: { id: number; name: string }) => {
      setSelectedPersonId(person.id);
      setPersonSheetOpen(true);
    },
    [],
  );

  const closePersonSheet = useCallback(() => {
    setPersonSheetOpen(false);
    setTimeout(() => setPersonData(null), 300);
  }, []);

  /* ── Fetch similar movies when player opens ── */

  const { data: similarResponse, isFetching: similarLoading } = useQuery({
    queryKey: ["similar-movies", playerOpen?.movieId],
    queryFn: () => api<{ data: unknown[] }>(`/api/movies/${playerOpen!.movieId}/similar`),
    enabled: playerOpen != null,
    staleTime: 300_000,
  });

  useEffect(() => {
    setSimilarMovies(similarResponse?.data || []);
  }, [similarResponse]);

  /* ── Create / destroy reel YouTube Player ── */

  useEffect(() => {
    if (!apiReady || playerOpen) return;

    const container = reelPlayerContainerRef.current;
    if (!container) return;

    const reel = reels[currentIndex];
    if (!reel?.trailerKey) return;

    const player = new YT.Player(container, {
      videoId: reel.trailerKey,
      height: "100%",
      width: "100%",
      playerVars: {
        autoplay: 1,
        mute: muted ? 1 : 0,
        controls: 0,
        modestbranding: 1,
        rel: 0,
        iv_load_policy: 3,
        fs: 0,
        playsinline: 1,
      },
      events: {
        onReady: (e: YT.PlayerEvent) => {
          e.target.playVideo();
        },
        onStateChange: (e: YT.PlayerEvent) => {
          if (e.target.getPlayerState() === 0) {
            goTo(currentIndex + 1);
          }
        },
      },
    });

    reelPlayerRef.current = player;

    return () => {
      player.destroy();
      reelPlayerRef.current = null;
    };
  }, [apiReady, currentIndex, playerOpen]);

  /* ── Sync mute state to reel player ── */

  useEffect(() => {
    const player = reelPlayerRef.current;
    if (!player) return;
    if (muted) player.mute();
    else player.unMute();
  }, [muted]);

  /* ── Create / destroy modal YouTube Player ── */

  useEffect(() => {
    if (!apiReady || !playerOpen) return;

    const container = modalPlayerContainerRef.current;
    if (!container) return;

    const player = new YT.Player(container, {
      videoId: playerOpen.videoKey,
      height: "100%",
      width: "100%",
      playerVars: {
        autoplay: 1,
        mute: 0,
        controls: 1,
        modestbranding: 1,
        rel: 0,
        iv_load_policy: 3,
        fs: 1,
        playsinline: 1,
        start: playerOpenTimeRef.current,
      },
      events: {
        onReady: (e: YT.PlayerEvent) => {
          e.target.playVideo();
        },
        onStateChange: (e: YT.PlayerEvent) => {
          if (e.target.getPlayerState() === 0) {
            setPlayerOpen(null);
          }
        },
      },
    });

    return () => {
      player.destroy();
    };
  }, [apiReady, playerOpen]);

  /* ── Cleanup on unmount ── */

  useEffect(() => {
    return () => {
      reelPlayerRef.current?.destroy();
      reelPlayerRef.current = null;
    };
  }, []);

  /* ── Loading / Empty ── */

  if (loading) {
    return (
      <Box
        style={{
          height: ch,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#000",
        }}
      >
        <Loader color="violet" />
      </Box>
    );
  }

  if (reels.length === 0) {
    return (
      <Box
        style={{
          height: ch,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#000",
        }}
      >
        <Text c="dimmed">No trailers available</Text>
      </Box>
    );
  }

  const currentReel = reels[currentIndex];
  const credits = creditsMap[currentReel?.movieId];
  const director = credits?.crew?.find((c) => c.job === "Director");
  const topCast = credits?.cast?.slice(0, 5) || [];

  /* ════════════ RENDER ════════════ */

  return (
    <Box
      ref={reelsContainerRef}
      style={{
        height: ch,
        width: "100%",
        overflow: "hidden",
        position: "relative",
        background: "#000",
        userSelect: "none",
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* ── Slide strip ── */}
      <Box
        style={{
          display: "flex",
          flexDirection: "column",
          transition: "transform 0.35s cubic-bezier(0.2, 0, 0, 1)",
          transform: `translateY(calc(-${currentIndex} * (100dvh - var(--app-shell-footer-height, 0px))))`,
          willChange: "transform",
        }}
      >
        {reels.map((reel, i) => {
          const isActive = i === currentIndex;

          return (
            <Box
              key={reel.id}
              style={{
                height: ch,
                width: "100%",
                position: "relative",
                overflow: "hidden",
                flexShrink: 0,
              }}
            >
              {/* Backdrop */}
              {reel.movieBackdrop && (
                <Image
                  src={`https://image.tmdb.org/t/p/w1280${reel.movieBackdrop}`}
                  alt=""
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
              )}

              {/* ── YouTube Player (active only) — fills entire slide ── */}
              {isActive && reel.trailerKey && !playerOpen && (
                <Box
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 2,
                  }}
                  onClick={() => {
                    const player = reelPlayerRef.current;
                    if (player) {
                      playerOpenTimeRef.current = player.getCurrentTime();
                      player.pauseVideo();
                    }
                    setPlayerOpen({
                      videoKey: reel.trailerKey,
                      movieId: reel.movieId,
                      movieTitle: reel.movieTitle,
                    });
                  }}
                >
                  <Box
                    style={{
                      position: "relative",
                      width: "100%",
                      height: "100%",
                      overflow: "hidden",
                    }}
                  >
                    <Box
                      ref={reelPlayerContainerRef}
                      style={{
                        width: "100%",
                        height: "100%",
                      }}
                    />
                    {/* Cover the YouTube logo watermark (bottom-right) */}
                    <Box
                      style={{
                        position: "absolute",
                        bottom: 0,
                        right: 0,
                        width: 120,
                        height: 28,
                        background: "linear-gradient(to left, #000 40%, transparent 100%)",
                        zIndex: 5,
                        pointerEvents: "none",
                      }}
                    />
                  </Box>
                  {/* Light tap hint overlay */}
                  <Box
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      pointerEvents: "none",
                    }}
                  >
                    <Box
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: "50%",
                        background: "rgba(255,255,255,0.12)",
                        backdropFilter: "blur(4px)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        opacity: 0,
                        transition: "opacity 0.2s",
                      }}
                    >
                      <Maximize size={22} color="white" />
                    </Box>
                  </Box>
                </Box>
              )}

              {/* Bottom edge dark gradient (for text readability) */}
              <Box
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: "30%",
                  background:
                    "linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0) 100%)",
                  pointerEvents: "none",
                  zIndex: 3,
                  opacity: overlayOpacity,
                  transition: overlayTrans,
                }}
              />

              {/* ── Caption overlay (toggle) ── */}
              {showInfo && reel.caption && (
                <Box
                  style={{
                    position: "absolute",
                    top: 80,
                    left: 16,
                    right: 16,
                    zIndex: 12,
                    background: "rgba(0,0,0,0.75)",
                    backdropFilter: "blur(8px)",
                    padding: 16,
                    borderRadius: 12,
                  }}
                >
                  <Text size="sm" c="gray.3">
                    {reel.caption}
                  </Text>
                </Box>
              )}

              {/* ── Bottom section (title + poster + credits) ── */}
              <Box
                style={{
                  position: "absolute",
                  bottom: 24,
                  left: 16,
                  right: 80,
                  zIndex: 10,
                  opacity: overlayOpacity,
                  transition: overlayTrans,
                }}
              >
                {/* Movie title */}
                <Text
                  size="xl"
                  fw={700}
                  c="white"
                  style={{
                    fontFamily: "var(--font-display)",
                    lineHeight: 1.2,
                  }}
                >
                  {reel.movieTitle}
                </Text>

                {reel.trailerName && (
                  <Text size="xs" c="gray.4" mt={2}>
                    {reel.trailerName}
                  </Text>
                )}

                {/* Credits strip */}
                {isActive && credits && (
                  <Box mt={12}>
                    {/* Director */}
                    {director && (
                      <Text size="xs" c="gray.4" mb={8}>
                        <Text
                          component="span"
                          c="gray.2"
                          fw={500}
                          style={{ cursor: "pointer" }}
                          onClick={() =>
                            openPersonSheet({
                              id: director.id,
                              name: director.name,
                            })
                          }
                        >
                          {director.name}
                        </Text>
                        <Text component="span" c="dimmed">
                          {" "}
                          · Director
                        </Text>
                      </Text>
                    )}

                    {/* Cast faces row */}
                    {topCast.length > 0 && (
                      <Group gap="xs" wrap="nowrap">
                        <ScrollArea scrollbarSize={0} style={{ flex: 1 }}>
                          <Group gap="sm" wrap="nowrap">
                            {topCast.map((actor) => (
                              <Box
                                key={actor.id}
                                ta="center"
                                style={{
                                  minWidth: 64,
                                  cursor: "pointer",
                                }}
                                onClick={() =>
                                  openPersonSheet({
                                    id: actor.id,
                                    name: actor.name,
                                  })
                                }
                              >
                                <Image
                                  src={profileImg(actor.profile_path, "w185")}
                                  alt={actor.name}
                                  w={48}
                                  h={48}
                                  radius="50%"
                                  fit="cover"
                                  style={{
                                    border: "2px solid rgba(255,255,255,0.15)",
                                    objectFit: "cover",
                                    background: "rgba(255,255,255,0.1)",
                                    display: "block",
                                    margin: "0 auto",
                                  }}
                                  fallbackSrc="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2248%22 height=%2248%22 viewBox=%220 0 24 24%22 fill=%22%23666%22%3E%3Cpath d=%22M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z%22/%3E%3C/svg%3E"
                                />
                                <Text
                                  size="xs"
                                  c="gray.4"
                                  lineClamp={1}
                                  mt={4}
                                  style={{ fontSize: 10 }}
                                >
                                  {actor.name.split(" ").pop()}
                                </Text>
                              </Box>
                            ))}

                            {/* View All */}
                            <Box
                              ta="center"
                              style={{ minWidth: 48, cursor: "pointer" }}
                              onClick={() => setCreditsSheetOpen(true)}
                            >
                              <Box
                                style={{
                                  width: 48,
                                  height: 48,
                                  borderRadius: "50%",
                                  background: "rgba(255,255,255,0.1)",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                <ChevronRight size={20} color="white" />
                              </Box>
                              <Text
                                size="xs"
                                c="gray.4"
                                style={{ fontSize: 10 }}
                              >
                                All
                              </Text>
                            </Box>
                          </Group>
                        </ScrollArea>
                      </Group>
                    )}
                  </Box>
                )}
              </Box>

              {/* ── Right action column ── */}
              <Box
                style={{
                  position: "absolute",
                  right: 12,
                  bottom: 100,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 18,
                  zIndex: 10,
                  opacity: overlayOpacity,
                  transition: overlayTrans,
                }}
              >
                <Tooltip label="Like" position="left" withArrow>
                  <ActionIcon variant="transparent" size="xl" c="white">
                    <Heart size={28} />
                  </ActionIcon>
                </Tooltip>
                <Text size="xs" c="white" style={{ marginTop: -14 }}>
                  {reel.likes || 0}
                </Text>

                <Tooltip label="Comments" position="left" withArrow>
                  <ActionIcon variant="transparent" size="xl" c="white">
                    <MessageCircle size={28} />
                  </ActionIcon>
                </Tooltip>
                <Text size="xs" c="white" style={{ marginTop: -14 }}>
                  0
                </Text>

                <Tooltip label="Share" position="left" withArrow>
                  <ActionIcon variant="transparent" size="xl" c="white">
                    <Share2 size={28} />
                  </ActionIcon>
                </Tooltip>

                {/* Mute / Unmute */}
                <Tooltip
                  label={muted ? "Unmute" : "Mute"}
                  position="left"
                  withArrow
                >
                  <ActionIcon
                    variant="transparent"
                    size="xl"
                    c="white"
                    onClick={toggleMute}
                  >
                    {muted ? <VolumeX size={26} /> : <Volume2 size={26} />}
                  </ActionIcon>
                </Tooltip>

                {/* Info toggle */}
                <Tooltip
                  label={showInfo ? "Hide info" : "Show info"}
                  position="left"
                  withArrow
                >
                  <ActionIcon
                    variant="transparent"
                    size="xl"
                    c={showInfo ? "violet" : "white"}
                    onClick={() => setShowInfo(!showInfo)}
                  >
                    <Info size={24} />
                  </ActionIcon>
                </Tooltip>
              </Box>

              {/* ── Poster inset ── */}
              <Box
                style={{
                  position: "absolute",
                  bottom: 24,
                  left: 16,
                  zIndex: 11,
                  display: "none",
                }}
              >
                {reel.moviePoster && (
                  <Image
                    src={`https://image.tmdb.org/t/p/w92${reel.moviePoster}`}
                    alt={reel.movieTitle}
                    w={42}
                    h={63}
                    radius={6}
                    fit="cover"
                    style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.5)" }}
                  />
                )}
              </Box>

              {/* ── Dot indicators ── */}
              <Box
                style={{
                  position: "absolute",
                  right: 6,
                  top: "50%",
                  transform: "translateY(-50%)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                  zIndex: 10,
                  opacity: overlayOpacity,
                  transition: overlayTrans,
                }}
              >
                {reels.slice(0, 20).map((_, di) => (
                  <Box
                    key={di}
                    style={{
                      width: 4,
                      height: 4,
                      borderRadius: "50%",
                      background:
                        di === i ? "white" : "rgba(255,255,255,0.3)",
                      transition: "background 0.2s",
                    }}
                  />
                ))}
              </Box>
            </Box>
          );
        })}
      </Box>

      {/* ── Fullscreen toggle (top-right, always visible) ── */}
      <ActionIcon
        variant="filled"
        size="lg"
        c="white"
        style={{
          position: "absolute",
          top: 16,
          right: 16,
          zIndex: 20,
          background: "rgba(0,0,0,0.5)",
        }}
        onClick={toggleReelFullscreen}
      >
        <Maximize size={22} />
      </ActionIcon>

      {/* ── Loading more indicator ── */}
      {loadingMore && (
        <Box
          style={{
            position: "absolute",
            bottom: 90,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 8,
            zIndex: 15,
            pointerEvents: "none",
          }}
        >
          <Loader color="violet" size="sm" />
          <Text size="xs" c="gray.5">
            Loading more trailers...
          </Text>
        </Box>
      )}

      {/* ═══════════════════════════════════════ */}
      {/* ── Credits bottom sheet ── */}
      {/* ═══════════════════════════════════════ */}
      {creditsSheetOpen && credits && (
        <Box
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 200,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Box
            style={{ flex: 1, background: "rgba(0,0,0,0.5)" }}
            onClick={() => setCreditsSheetOpen(false)}
          />
          <Paper
            style={{
              maxHeight: "75vh",
              display: "flex",
              flexDirection: "column",
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              overflow: "hidden",
              background: "var(--mantine-color-cineSphereDark-1)",
            }}
          >
            {/* Header */}
            <Box
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "16px 20px",
                borderBottom: "1px solid var(--mantine-color-default-border)",
              }}
            >
              <Text fw={700} size="lg" c="white">
                Cast & Crew
              </Text>
              <ActionIcon
                variant="subtle"
                onClick={() => setCreditsSheetOpen(false)}
              >
                <X size={20} />
              </ActionIcon>
            </Box>

            <ScrollArea style={{ flex: 1 }} offsetScrollbars>
              <Stack gap="xs" p="md">
                {/* Cast */}
                {credits.cast.length > 0 && (
                  <>
                    <Text size="sm" fw={600} c="gray.3" mb={4}>
                      Cast
                    </Text>
                    {credits.cast.map((actor) => (
                      <Box
                        key={actor.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                          padding: "8px 4px",
                          borderRadius: 8,
                          cursor: "pointer",
                          transition: "background 0.15s",
                        }}
                        onClick={() => {
                          setCreditsSheetOpen(false);
                          openPersonSheet({
                            id: actor.id,
                            name: actor.name,
                          });
                        }}
                      >
                        <Image
                          src={profileImg(actor.profile_path, "w185")}
                          alt={actor.name}
                          w={44}
                          h={44}
                          radius="50%"
                          fit="cover"
                          style={{
                            flexShrink: 0,
                            background: "rgba(255,255,255,0.08)",
                          }}
                        />
                        <Box style={{ flex: 1, minWidth: 0 }}>
                          <Text size="sm" fw={500} c="white" lineClamp={1}>
                            {actor.name}
                          </Text>
                          <Text size="xs" c="dimmed" lineClamp={1}>
                            {actor.character}
                          </Text>
                        </Box>
                        <ChevronRight
                          size={16}
                          color="var(--mantine-color-gray-6)"
                        />
                      </Box>
                    ))}
                  </>
                )}

                {/* Crew */}
                {credits.crew.filter((c) =>
                  ["Director", "Writer", "Screenplay", "Producer"].includes(
                    c.job,
                  ),
                ).length > 0 && (
                  <>
                    <Text size="sm" fw={600} c="gray.3" mt="md" mb={4}>
                      Crew
                    </Text>
                    {credits.crew
                      .filter((c) =>
                        ["Director", "Writer", "Screenplay", "Producer"].includes(
                          c.job,
                        ),
                      )
                      .map((member) => (
                        <Box
                          key={`${member.id}-${member.job}`}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 12,
                            padding: "8px 4px",
                            borderRadius: 8,
                            cursor: "pointer",
                            transition: "background 0.15s",
                          }}
                          onClick={() => {
                            setCreditsSheetOpen(false);
                            openPersonSheet({
                              id: member.id,
                              name: member.name,
                            });
                          }}
                        >
                          <Box
                            style={{
                              width: 44,
                              height: 44,
                              borderRadius: "50%",
                              background: "rgba(255,255,255,0.08)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                            }}
                          >
                            <Clapperboard size={18} color="#888" />
                          </Box>
                          <Box style={{ flex: 1, minWidth: 0 }}>
                            <Text size="sm" fw={500} c="white" lineClamp={1}>
                              {member.name}
                            </Text>
                            <Text size="xs" c="dimmed" lineClamp={1}>
                              {member.job}
                            </Text>
                          </Box>
                          <ChevronRight
                            size={16}
                            color="var(--mantine-color-gray-6)"
                          />
                        </Box>
                      ))}
                  </>
                )}
              </Stack>
            </ScrollArea>
          </Paper>
        </Box>
      )}

      {/* ═══════════════════════════════════════ */}
      {/* ── Person filmography sheet ── */}
      {/* ═══════════════════════════════════════ */}
      {personSheetOpen && (
        <Box
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 210,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Box
            style={{ flex: 1, background: "rgba(0,0,0,0.5)" }}
            onClick={closePersonSheet}
          />
          <Paper
            style={{
              maxHeight: "80vh",
              display: "flex",
              flexDirection: "column",
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              overflow: "hidden",
              background: "var(--mantine-color-cineSphereDark-1)",
            }}
          >
            {/* Header */}
            <Box
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "16px 20px",
                borderBottom: "1px solid var(--mantine-color-default-border)",
              }}
            >
              <Text fw={700} size="lg" c="white">
                Filmography
              </Text>
              <ActionIcon variant="subtle" onClick={closePersonSheet}>
                <X size={20} />
              </ActionIcon>
            </Box>

            <ScrollArea style={{ flex: 1 }} offsetScrollbars>
              {personLoading && (
                <Box
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    padding: 48,
                  }}
                >
                  <Loader color="violet" />
                </Box>
              )}

              {!personLoading && personData && (
                <Stack gap={0}>
                  {/* Person header */}
                  <Box
                    style={{
                      display: "flex",
                      gap: 16,
                      padding: "16px 20px",
                      borderBottom:
                        "1px solid var(--mantine-color-default-border)",
                    }}
                  >
                    <Image
                      src={profileImg(personData.person.profile_path, "w185")}
                      alt={personData.person.name}
                      w={80}
                      h={80}
                      radius="50%"
                      fit="cover"
                      style={{
                        flexShrink: 0,
                        background: "rgba(255,255,255,0.08)",
                      }}
                    />
                    <Box style={{ flex: 1, minWidth: 0 }}>
                      <Text size="xl" fw={700} c="white">
                        {personData.person.name}
                      </Text>
                      {personData.person.known_for_department && (
                        <Badge
                          variant="light"
                          color="gray"
                          size="sm"
                          mt={4}
                        >
                          {personData.person.known_for_department}
                        </Badge>
                      )}
                      {personData.person.biography && (
                        <Text
                          size="xs"
                          c="dimmed"
                          lineClamp={4}
                          mt={8}
                          style={{ lineHeight: 1.5 }}
                        >
                          {personData.person.biography}
                        </Text>
                      )}
                    </Box>
                  </Box>

                  {/* Filmography grid */}
                  <Box p="md">
                    {personData.credits.cast.length > 0 && (
                      <>
                        <Text size="sm" fw={600} c="gray.3" mb="sm">
                          Actor
                        </Text>
                        <SimpleGrid cols={{ base: 3, xs: 4, sm: 5 }} spacing="sm">
                          {personData.credits.cast.map((movie: any) => (
                            <Anchor
                              key={`cast-${movie.id}`}
                              component={Link}
                              href={`/movies/${movie.id}`}
                              underline="never"
                              onClick={closePersonSheet}
                            >
                              <Box>
                                <Image
                                  src={posterImg(movie.poster_path, "w185")}
                                  alt={movie.title}
                                  width="100%"
                                  style={{
                                    aspectRatio: "2/3",
                                    borderRadius: 8,
                                    objectFit: "cover",
                                    background: "rgba(255,255,255,0.06)",
                                  }}
                                />
                                <Text
                                  size="xs"
                                  c="white"
                                  lineClamp={1}
                                  mt={4}
                                  fw={500}
                                >
                                  {movie.title}
                                </Text>
                                <Text size="xs" c="dimmed">
                                  {movie.release_date?.slice(0, 4) || ""}
                                </Text>
                              </Box>
                            </Anchor>
                          ))}
                        </SimpleGrid>
                      </>
                    )}

                    {personData.credits.crew.length > 0 && (
                      <>
                        <Text size="sm" fw={600} c="gray.3" mb="sm" mt="lg">
                          Crew
                        </Text>
                        <SimpleGrid cols={{ base: 3, xs: 4, sm: 5 }} spacing="sm">
                          {personData.credits.crew.map((movie: any) => (
                            <Anchor
                              key={`crew-${movie.id}-${movie.job}`}
                              component={Link}
                              href={`/movies/${movie.id}`}
                              underline="never"
                              onClick={closePersonSheet}
                            >
                              <Box>
                                <Image
                                  src={posterImg(movie.poster_path, "w185")}
                                  alt={movie.title}
                                  width="100%"
                                  style={{
                                    aspectRatio: "2/3",
                                    borderRadius: 8,
                                    objectFit: "cover",
                                    background: "rgba(255,255,255,0.06)",
                                  }}
                                />
                                <Text
                                  size="xs"
                                  c="white"
                                  lineClamp={1}
                                  mt={4}
                                  fw={500}
                                >
                                  {movie.title}
                                </Text>
                                <Text size="xs" c="dimmed">
                                  {movie.job}
                                </Text>
                              </Box>
                            </Anchor>
                          ))}
                        </SimpleGrid>
                      </>
                    )}
                  </Box>
                </Stack>
              )}

              {!personLoading && !personData && (
                <Text c="dimmed" ta="center" py={48}>
                  Person not found
                </Text>
              )}
            </ScrollArea>
          </Paper>
        </Box>
      )}

      {/* ═══════════════════════════════════════ */}
      {/* ── Full-screen media player ── */}
      {/* ═══════════════════════════════════════ */}
      {playerOpen && (
        <Box
          ref={playerContainerRef}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 300,
            background: "#000",
            display: "flex",
            flexDirection: isDesktop ? "row" : "column",
          }}
        >
          {/* Top bar: Close + Fullscreen buttons */}
          <Box
            style={{
              position: "absolute",
              top: 16,
              left: 16,
              right: 16,
              display: "flex",
              justifyContent: "space-between",
              zIndex: 10,
              pointerEvents: "none",
            }}
          >
            <ActionIcon
              variant="filled"
              size="lg"
              c="white"
              style={{ pointerEvents: "auto", background: "rgba(0,0,0,0.5)" }}
              onClick={() => setPlayerOpen(null)}
            >
              <X size={24} />
            </ActionIcon>
            <ActionIcon
              variant="filled"
              size="lg"
              c="white"
              style={{ pointerEvents: "auto", background: "rgba(0,0,0,0.5)" }}
              onClick={togglePlayerFullscreen}
            >
              <Maximize size={22} />
            </ActionIcon>
          </Box>

          {/* ── Video area ── */}
          <Box
            style={{
              flex: isDesktop ? 1 : undefined,
              height: isDesktop ? "100%" : "60%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#000",
              position: "relative",
            }}
          >
            <Box
              ref={modalPlayerContainerRef}
              style={{
                width: "100%",
                height: "100%",
              }}
            />
          </Box>

          {/* ── Related movies panel ── */}
          <Box
            style={{
              width: isDesktop ? 300 : "100%",
              height: isDesktop ? "100%" : "40%",
              background: "var(--mantine-color-cineSphereDark-1)",
              borderLeft: isDesktop
                ? "1px solid var(--mantine-color-default-border)"
                : "none",
              borderTop: isDesktop
                ? "none"
                : "1px solid var(--mantine-color-default-border)",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            <Box px="md" pt="md" pb="sm">
              <Text fw={600} size="sm" c="gray.3">
                Related Movies
              </Text>
            </Box>
            <Box
              style={{
                flex: 1,
                overflowY: isDesktop ? "auto" : "hidden",
                overflowX: isDesktop ? "hidden" : "auto",
                padding: "0 12px 12px",
              }}
            >
              {similarLoading && (
                <Box ta="center" py="xl">
                  <Loader color="violet" size="sm" />
                </Box>
              )}
              {!similarLoading && similarMovies.length === 0 && (
                <Text size="xs" c="dimmed" ta="center" py="xl">
                  No related movies found
                </Text>
              )}
              {!similarLoading && (
                <Group gap="sm" wrap={isDesktop ? "wrap" : "nowrap"}>
                  {similarMovies.map((m: any) => (
                    <Anchor
                      key={m.id}
                      component={Link}
                      href={`/movies/${m.id}`}
                      underline="never"
                      onClick={() => setPlayerOpen(null)}
                      style={{
                        flexShrink: 0,
                        width: isDesktop ? "100%" : 120,
                      }}
                    >
                      <Box
                        style={{
                          display: "flex",
                          flexDirection: isDesktop ? "row" : "column",
                          gap: 10,
                          alignItems: isDesktop ? "center" : undefined,
                          padding: "8px 4px",
                          borderRadius: 8,
                          transition: "background 0.15s",
                        }}
                      >
                        <Image
                          src={
                            m.poster_path
                              ? `https://image.tmdb.org/t/p/w185${m.poster_path}`
                              : null
                          }
                          alt={m.title}
                          w={isDesktop ? 48 : 80}
                          h={isDesktop ? 72 : 120}
                          radius={6}
                          fit="cover"
                          style={{
                            flexShrink: 0,
                            background: "rgba(255,255,255,0.06)",
                            display: "block",
                          }}
                        />
                        <Box style={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
                          <Text size="sm" c="white" lineClamp={1} fw={500}>
                            {m.title}
                          </Text>
                          <Text size="xs" c="dimmed">
                            {m.release_date?.slice(0, 4) || ""}
                          </Text>
                        </Box>
                      </Box>
                    </Anchor>
                  ))}
                </Group>
              )}
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
}
