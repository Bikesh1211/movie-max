"use client";

import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import {
  ActionIcon,
  Box,
  Text,
  Image,
  Loader,
  Tooltip,
  Badge,
  Indicator,
} from "@mantine/core";
import {
  Heart,
  MessageCircle,
  Share2,
  Volume2,
  VolumeX,
  Star,
} from "lucide-react";
import { useAuth } from "@clerk/nextjs";
import { loadYouTubeAPI } from "@/lib/youtube/player";
import { GENRES } from "@/lib/tmdb/genres";
import { CommentsSheet } from "@/components/shared/CommentsSheet";

/* ---------- types ---------- */

interface ClipItem {
  id: string;
  videoKey: string;
  videoName: string | null;
  videoType: string;
  movieId: number;
  movieTitle: string;
  moviePoster: string | null;
  movieBackdrop: string | null;
  caption: string | null;
  voteAverage: number;
  releaseDate: string | null;
  genreIds: number[];
}

interface Meta {
  page: number;
  seed: number;
  hasMore: boolean;
}

/* ---------- helpers ---------- */

const TYPE_COLORS: Record<string, string> = {
  Trailer: "#ef4444",
  Teaser: "#f97316",
  Clip: "#7c3aed",
  "Behind the Scenes": "#f59e0b",
  Featurette: "#22c55e",
  Bloopers: "#ec4899",
  "Opening Credits": "#06b6d4",
  Interview: "#8b5cf6",
};

const TYPE_ICONS: Record<string, string> = {
  Trailer: "🎬",
  Teaser: "👀",
  Clip: "🎞️",
  "Behind the Scenes": "🎥",
  Featurette: "📺",
  Bloopers: "😂",
  "Opening Credits": "🌟",
  Interview: "🎙️",
};

function typeColor(type: string): string {
  return TYPE_COLORS[type] || "#64748b";
}

function typeIcon(type: string): string {
  return TYPE_ICONS[type] || "🎬";
}

function genreNames(ids: number[]): string {
  return ids
    .map((id) => GENRES.find((g) => g.id === id)?.name)
    .filter(Boolean)
    .slice(0, 3)
    .join(" · ");
}

function extractYear(date: string | null): string {
  if (!date) return "";
  return date.slice(0, 4);
}

function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

/* ---------- component ---------- */

export default function ClipsPage() {
  const { isSignedIn } = useAuth();

  const [clips, setClips] = useState<ClipItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [muted, setMuted] = useState(true);
  const [showInfo, setShowInfo] = useState(false);
  const [apiReady, setApiReady] = useState(false);
  const [meta, setMeta] = useState<Meta | null>(null);

  const [likedClips, setLikedClips] = useState<Set<string>>(new Set());
  const [submittingLikes, setSubmittingLikes] = useState<Set<string>>(new Set());

  const [commentsTarget, setCommentsTarget] = useState<{
    targetId: string;
  } | null>(null);

  const playerContainerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YT.Player | null>(null);
  const touchStartY = useRef(0);
  const currentIndexRef = useRef(currentIndex);

  const seed = useMemo(() => Math.floor(Math.random() * 100), []);
  const pageRef = useRef(1);

  const ch = "calc(100dvh - var(--app-shell-footer-height, 0px))";

  /* ---- auto-advance on video end ---- */
  const goTo = useCallback(
    (index: number) => {
      if (index < 0 || index >= clips.length) return;
      setCurrentIndex(index);
      setShowInfo(false);
    },
    [clips.length],
  );

  /* ---- infinite scroll: load more when near end ---- */
  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  useEffect(() => {
    if (!meta?.hasMore || loadingMore || loading) return;
    if (currentIndex < clips.length - 4) return;
    setLoadingMore(true);
    const p = pageRef.current + 1;
    fetch(`/api/clips?page=${p}&seed=${seed}`)
      .then((r) => r.json())
      .then((json) => {
        const newClips: ClipItem[] = json.data || [];
        if (newClips.length > 0) {
          setClips((prev) => [...prev, ...newClips]);
          pageRef.current = p;
        }
        setMeta(json.meta || null);
      })
      .catch(() => {})
      .finally(() => setLoadingMore(false));
  }, [currentIndex, meta, loadingMore, loading, clips.length, seed]);

  /* ---- initial fetch ---- */
  useEffect(() => {
    setLoading(true);
    fetch(`/api/clips?page=1&seed=${seed}`)
      .then((r) => r.json())
      .then((json) => {
        setClips(json.data || []);
        setMeta(json.meta || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [seed]);

  /* ---- YT API init ---- */
  useEffect(() => {
    loadYouTubeAPI()
      .then(() => setApiReady(true))
      .catch(() => {});
  }, []);

  /* ---- swipe / wheel / keyboard ---- */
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

  /* ---- YouTube player ---- */
  useEffect(() => {
    if (!apiReady) return;
    const container = playerContainerRef.current;
    if (!container) return;
    const clip = clips[currentIndex];
    if (!clip?.videoKey) return;

    const player = new YT.Player(container, {
      videoId: clip.videoKey,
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
        origin: window.location.origin,
        widget_referrer: window.location.origin,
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

    playerRef.current = player;

    return () => {
      player.destroy();
      playerRef.current = null;
    };
  }, [apiReady, currentIndex, clips]);

  /* ---- mute toggle (no player recreation) ---- */
  useEffect(() => {
    const player = playerRef.current;
    if (!player || !player.unMute) return;
    if (muted) player.mute();
    else player.unMute();
  }, [muted]);

  /* ---- cleanup ---- */
  useEffect(() => {
    return () => {
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, []);

  /* ---- like handler ---- */
  const handleLike = useCallback(
    async (clip: ClipItem) => {
      if (!isSignedIn || submittingLikes.has(clip.id)) return;
      const isLiked = likedClips.has(clip.id);
      setSubmittingLikes((prev) => new Set(prev).add(clip.id));
      try {
        if (isLiked) {
          const res = await fetch(
            `/api/social/like?targetType=reel&targetId=${clip.id}`,
            { method: "DELETE" },
          );
          if (res.ok) {
            setLikedClips((prev) => {
              const next = new Set(prev);
              next.delete(clip.id);
              return next;
            });
          }
        } else {
          const res = await fetch("/api/social/like", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ targetType: "reel", targetId: clip.id }),
          });
          if (res.ok || res.status === 409) {
            setLikedClips((prev) => new Set(prev).add(clip.id));
          }
        }
      } catch {
        // silent
      } finally {
        setSubmittingLikes((prev) => {
          const next = new Set(prev);
          next.delete(clip.id);
          return next;
        });
      }
    },
    [isSignedIn, likedClips, submittingLikes],
  );

  /* ---- share handler ---- */
  const handleShare = useCallback((clip: ClipItem) => {
    const url = `${window.location.origin}/movies/${clip.movieId}`;
    if (navigator.share) {
      navigator.share({ title: clip.movieTitle, url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url).catch(() => {});
    }
  }, []);

  /* ---- render ---- */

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

  if (clips.length === 0) {
    return (
      <Box
        style={{
          height: ch,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#000",
          gap: 16,
        }}
      >
        <Text size="lg" c="dimmed">
          No clips available
        </Text>
        <Text size="sm" c="dimmed">
          Try again later for new movie clips
        </Text>
      </Box>
    );
  }

  const currentClip = clips[currentIndex];

  return (
    <Box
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
      {/* Slide strip */}
      <Box
        style={{
          display: "flex",
          flexDirection: "column",
          transition: "transform 0.35s cubic-bezier(0.2, 0, 0, 1)",
          transform: `translateY(calc(-${currentIndex} * ${ch}))`,
          willChange: "transform",
        }}
      >
        {clips.map((clip, i) => {
          const isActive = i === currentIndex;
          const isLiked = likedClips.has(clip.id);
          const year = extractYear(clip.releaseDate);
          const genres = genreNames(clip.genreIds);

          return (
            <Box
              key={clip.id}
              style={{
                height: ch,
                width: "100%",
                position: "relative",
                overflow: "hidden",
                flexShrink: 0,
              }}
            >
              {/* ---- ambient blurred backdrop ---- */}
              <Box
                style={{
                  position: "absolute",
                  inset: 0,
                  zIndex: 0,
                }}
              >
                {clip.movieBackdrop && (
                  <>
                    <Image
                      src={`https://image.tmdb.org/t/p/w1280${clip.movieBackdrop}`}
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
                        backdropFilter: "blur(48px) saturate(1.4)",
                        background:
                          "linear-gradient(to right, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.3) 50%, rgba(0,0,0,0.7) 100%)",
                      }}
                    />
                  </>
                )}
              </Box>

              {/* ---- YouTube player (active only) ---- */}
              {isActive && clip.videoKey && (
                <Box
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 2,
                  }}
                >
                  <Box
                    ref={playerContainerRef}
                    style={{
                      width: "100%",
                      height: "100%",
                      pointerEvents: "none",
                    }}
                  />
                  {/* Subtle mask to hide YouTube's internal UI (play/pause/prev/next buttons) */}
                  <Box
                    style={{
                      position: "absolute",
                      inset: 0,
                      background: "rgba(0,0,0,0.12)",
                      pointerEvents: "none",
                    }}
                  />
                </Box>
              )}

              {/* ---- YouTube brand covers ---- */}
              {isActive && clip.videoKey && (
                <>
                  {/* Cover YouTube logo + "Watch on YouTube" (bottom-right) */}
                  <Box
                    style={{
                      position: "absolute",
                      bottom: 0,
                      right: 0,
                      width: 240,
                      height: 40,
                      zIndex: 5,
                      pointerEvents: "none",
                      background:
                        "linear-gradient(to left, #000 0%, transparent 50%)",
                    }}
                  />
                  {/* Cover YouTube video title overlay (bottom-left) */}
                  <Box
                    style={{
                      position: "absolute",
                      bottom: 0,
                      left: 0,
                      width: 200,
                      height: 40,
                      zIndex: 5,
                      pointerEvents: "none",
                      background:
                        "linear-gradient(to right, #000 0%, transparent 50%)",
                    }}
                  />
                </>
              )}

              {/* ---- gradients overlays ---- */}
              <Box
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 40%, rgba(0,0,0,0.1) 60%, transparent 80%)",
                  pointerEvents: "none",
                  zIndex: 3,
                }}
              />

              {/* ---- top bar: counter ---- */}
              <Box
                style={{
                  position: "absolute",
                  top: 12,
                  left: 16,
                  zIndex: 20,
                }}
              >
                <Box
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "4px 12px",
                    borderRadius: 20,
                    background: "rgba(0,0,0,0.5)",
                    backdropFilter: "blur(8px)",
                  }}
                >
                  <Text size="xs" c="white" fw={600}>
                    {i + 1}
                  </Text>
                  <Text size="xs" c="gray.5">
                    /
                  </Text>
                  <Text size="xs" c="gray.5">
                    {clips.length}
                  </Text>
                </Box>
              </Box>

              {/* ---- info overlay toggle ---- */}
              {showInfo && clip.caption && (
                <Box
                  style={{
                    position: "absolute",
                    top: 60,
                    left: 16,
                    right: 16,
                    zIndex: 12,
                    background: "rgba(0,0,0,0.8)",
                    backdropFilter: "blur(8px)",
                    padding: 16,
                    borderRadius: 12,
                  }}
                >
                  <Text size="sm" c="gray.3">
                    {clip.caption}
                  </Text>
                </Box>
              )}

              {/* ---- bottom info section ---- */}
              <Box
                style={{
                  position: "absolute",
                  bottom: 24,
                  left: 16,
                  right: 80,
                  zIndex: 10,
                }}
              >
                {/* type badge */}
                {clip.videoType && (
                  <Badge
                    size="sm"
                    style={{
                      background: typeColor(clip.videoType),
                      marginBottom: 8,
                    }}
                  >
                    {typeIcon(clip.videoType)} {clip.videoType}
                  </Badge>
                )}

                {/* movie title */}
                <Text
                  size="xl"
                  fw={700}
                  c="white"
                  style={{
                    fontFamily: "var(--font-display)",
                    lineHeight: 1.2,
                  }}
                >
                  {clip.movieTitle}
                </Text>

                {/* year · genres */}
                {(year || genres) && (
                  <Text size="xs" c="gray.4" mt={2}>
                    {year}
                    {year && genres ? " · " : ""}
                    {genres}
                  </Text>
                )}

                {/* rating */}
                {clip.voteAverage > 0 && (
                  <Box
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                      marginTop: 4,
                    }}
                  >
                    <Star size={12} fill="#f59e0b" color="#f59e0b" />
                    <Text size="xs" c="yellow.5" fw={600}>
                      {clip.voteAverage.toFixed(1)}
                    </Text>
                  </Box>
                )}

                {/* video name */}
                {clip.videoName && (
                  <Text size="xs" c="gray.4" mt={4} lineClamp={2}>
                    {clip.videoName}
                  </Text>
                )}
              </Box>

              {/* ---- right action column ---- */}
              <Box
                style={{
                  position: "absolute",
                  right: 12,
                  bottom: 100,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 2,
                  zIndex: 10,
                }}
              >
                <ActionIcon
                  variant="transparent"
                  color="white"
                  style={{
                    width: 44,
                    height: 44,
                    background: "rgba(0,0,0,0.35)",
                    backdropFilter: "blur(8px)",
                    borderRadius: "50%",
                  }}
                  onClick={() => handleLike(clip)}
                >
                  <Heart
                    size={24}
                    fill={isLiked ? "#f43f5e" : "none"}
                    color={isLiked ? "#f43f5e" : "white"}
                  />
                </ActionIcon>
                <Text
                  size="xs"
                  c="white"
                  style={{ textShadow: "0 1px 4px rgba(0,0,0,0.6)" }}
                >
                  {formatCount(isLiked ? 1 : 0)}
                </Text>

                <Box mt={6}>
                  <ActionIcon
                    variant="transparent"
                    color="white"
                    style={{
                      width: 44,
                      height: 44,
                      background: "rgba(0,0,0,0.35)",
                      backdropFilter: "blur(8px)",
                      borderRadius: "50%",
                    }}
                    onClick={() =>
                      setCommentsTarget({ targetId: clip.id })
                    }
                  >
                    <MessageCircle size={24} />
                  </ActionIcon>
                </Box>

                <Box mt={6}>
                  <Tooltip label="Share" position="left">
                    <ActionIcon
                      variant="transparent"
                      color="white"
                      style={{
                        width: 44,
                        height: 44,
                        background: "rgba(0,0,0,0.35)",
                        backdropFilter: "blur(8px)",
                        borderRadius: "50%",
                      }}
                      onClick={() => handleShare(clip)}
                    >
                      <Share2 size={22} />
                    </ActionIcon>
                  </Tooltip>
                </Box>

                <Box mt={6}>
                  <Tooltip label={muted ? "Unmute" : "Mute"} position="left">
                    <ActionIcon
                      variant="transparent"
                      color="white"
                      style={{
                        width: 44,
                        height: 44,
                        background: "rgba(0,0,0,0.35)",
                        backdropFilter: "blur(8px)",
                        borderRadius: "50%",
                      }}
                      onClick={() => setMuted(!muted)}
                    >
                      {muted ? <VolumeX size={22} /> : <Volume2 size={22} />}
                    </ActionIcon>
                  </Tooltip>
                </Box>

                <Box mt={6}>
                  <Tooltip
                    label={showInfo ? "Hide info" : "Show info"}
                    position="left"
                  >
                    <ActionIcon
                      variant="transparent"
                      color={showInfo ? "violet" : "white"}
                      style={{
                        width: 44,
                        height: 44,
                        background: "rgba(0,0,0,0.35)",
                        backdropFilter: "blur(8px)",
                        borderRadius: "50%",
                      }}
                      onClick={() => setShowInfo(!showInfo)}
                    >
                      <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 16v-4" />
                        <path d="M12 8h.01" />
                      </svg>
                    </ActionIcon>
                  </Tooltip>
                </Box>
              </Box>

              {/* ---- dot indicators ---- */}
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
                }}
              >
                {clips.slice(0, 30).map((_, di) => (
                  <Box
                    key={di}
                    style={{
                      width: 4,
                      height: 4,
                      borderRadius: "50%",
                      background:
                        di === i
                          ? typeColor(currentClip.videoType)
                          : "rgba(255,255,255,0.25)",
                      transition: "background 0.2s",
                    }}
                  />
                ))}
              </Box>

              {/* ---- loading more indicator ---- */}
              {loadingMore && i === clips.length - 1 && (
                <Box
                  style={{
                    position: "absolute",
                    bottom: 80,
                    left: 0,
                    right: 0,
                    display: "flex",
                    justifyContent: "center",
                    zIndex: 15,
                  }}
                >
                  <Loader size="sm" color="violet" />
                </Box>
              )}
            </Box>
          );
        })}
      </Box>

      {/* ---- Comments sheet ---- */}
      {commentsTarget && (
        <CommentsSheet
          opened={!!commentsTarget}
          onClose={() => setCommentsTarget(null)}
          targetType="reel"
          targetId={commentsTarget.targetId}
        />
      )}
    </Box>
  );
}
