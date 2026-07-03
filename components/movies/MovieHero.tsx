"use client";

import { useRef, useState } from "react";
import {
  Box,
  Button,
  Group,
  Text,
  Badge,
  Title,
  ActionIcon,
  Tooltip,
} from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import {
  Play,
  Bookmark,
  Heart,
  Share2,
  Star,
  ExternalLink,
  ChevronRight,
  TrendingUp,
} from "lucide-react";
import { motion, useScroll, useTransform, useMotionValue, useSpring } from "framer-motion";
import { StreamPlayer } from "@/components/streaming/StreamPlayer";
import { tmdbImage } from "@/lib/tmdb/client";
import type { TMDBGenre, TMDBTVSeason } from "@/lib/tmdb/types";

interface QualityBadge {
  label: string;
  variant: "gradient" | "outline";
}

interface SmartBadge {
  label: string;
  color: string;
  icon?: React.ReactNode;
}

interface MovieHeroProps {
  tmdbId: number;
  kind: "movie" | "tv";
  title: string;
  backdropUrl: string | null;
  posterUrl: string | null;
  year: string;
  genres?: TMDBGenre[];
  tagline?: string | null;
  rating: number;
  certification?: string;
  runtime?: string;
  overview?: string;
  seasons?: TMDBTVSeason[];
  imdbId?: string | null;
  trailerKey?: string | null;
  qualityBadges?: QualityBadge[];
  smartBadges?: SmartBadge[];
  popularity?: number;
  tmdbScore?: number;
  watchProviders?: Record<string, {
    flatrate?: { provider_name: string; logo_path: string; provider_id: number }[];
    rent?: { provider_name: string; logo_path: string; provider_id: number }[];
    buy?: { provider_name: string; logo_path: string; provider_id: number }[];
  }>;

  onFavorite?: () => void;
  onWatchlist?: () => void;
  onShare?: () => void;
  isFavorited?: boolean;
  isInWatchlist?: boolean;

  continueWatching?: {
    progress: number;
    remaining: string;
  } | null;

  onPlayClick?: () => void;
}

export function MovieHero({
  tmdbId,
  kind,
  title,
  backdropUrl,
  posterUrl,
  year,
  genres,
  tagline,
  rating,
  certification,
  runtime,
  overview,
  seasons,
  imdbId,
  trailerKey,
  qualityBadges,
  smartBadges,
  popularity,
  tmdbScore,
  watchProviders,
  onFavorite,
  onWatchlist,
  onShare,
  isFavorited,
  isInWatchlist,
  continueWatching,
  onPlayClick,
}: MovieHeroProps) {
  const [showTrailer, setShowTrailer] = useState(false);
  const [backdropError, setBackdropError] = useState(false);
  const isMobile = useMediaQuery("(max-width: 62em)");
  const posterRef = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();

  const badges = qualityBadges ?? [{ label: "HD", variant: "gradient" }];

  const backdropScale = useTransform(scrollY, [0, 600], [1, 1.25]);
  const backdropOpacity = useTransform(scrollY, [0, 500], [1, 0.1]);
  const backdropBlur = useTransform(scrollY, [0, 500], [0, 8]);
  const backdropFilterValue = useTransform(backdropBlur, (v) => `blur(${v}px)`);
  const infoY = useTransform(scrollY, [0, 400], [0, 100]);
  const infoOpacity = useTransform(scrollY, [0, 400], [1, 0.85]);

  const formattedRating = rating > 0 ? rating.toFixed(1) : "—";

  // Poster 3D tilt
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [8, -8]), { damping: 20, stiffness: 200 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-8, 8]), { damping: 20, stiffness: 200 });

  function handlePosterMove(e: React.MouseEvent) {
    if (!posterRef.current || isMobile) return;
    const rect = posterRef.current.getBoundingClientRect();
    const xVal = (e.clientX - rect.left) / rect.width - 0.5;
    const yVal = (e.clientY - rect.top) / rect.height - 0.5;
    x.set(xVal);
    y.set(yVal);
  }

  function handlePosterLeave() {
    x.set(0);
    y.set(0);
  }

  function handleShare() {
    if (navigator.share) {
      navigator.share({ title, url: window.location.href }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    onShare?.();
  }

  return (
    <>
      <Box
        style={{
          position: "relative",
          width: "100%",
          height: isMobile ? "55vh" : "85vh",
          minHeight: isMobile ? 380 : 560,
          maxHeight: isMobile ? 600 : 960,
          overflow: "hidden",
          willChange: "transform",
        }}
      >
        {/* Animated backdrop with parallax (desktop only) */}
        {!isMobile ? (
          <motion.div
            style={{
              position: "absolute",
              inset: 0,
              scale: backdropScale,
              opacity: backdropOpacity,
              filter: backdropFilterValue,
              willChange: "transform, opacity",
            }}
          >
            {backdropUrl && !backdropError ? (
              <Box
                component="img"
                src={backdropUrl}
                alt={title}
                loading="lazy"
                onError={() => setBackdropError(true)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
              />
            ) : (
              <Box
                style={{
                  width: "100%",
                  height: "100%",
                  background: "linear-gradient(135deg, var(--mantine-color-cineSphereDark-0) 0%, var(--mantine-color-cineSphereDark-2) 100%)",
                }}
              />
            )}
          </motion.div>
        ) : (
          <Box
            style={{
              position: "absolute",
              inset: 0,
            }}
          >
            {backdropUrl && !backdropError ? (
              <Box
                component="img"
                src={backdropUrl}
                alt={title}
                loading="lazy"
                onError={() => setBackdropError(true)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
              />
            ) : (
              <Box
                style={{
                  width: "100%",
                  height: "100%",
                  background: "linear-gradient(135deg, var(--mantine-color-cineSphereDark-0) 0%, var(--mantine-color-cineSphereDark-2) 100%)",
                }}
              />
            )}
          </Box>
        )}

        {/* Gradient overlays */}
        <Box
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(
              to top,
              var(--mantine-color-body) 0%,
              rgba(0,0,0,0.65) 35%,
              rgba(0,0,0,0.25) 65%,
              rgba(0,0,0,0.05) 100%
            )`,
            pointerEvents: "none",
          }}
        />
        <Box
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 200,
            background:
              "linear-gradient(rgba(0,0,0,0.7) 0%, transparent 100%)",
            pointerEvents: "none",
          }}
        />

        {/* Top badges */}
        <Box
          style={{
            position: "absolute",
            top: 20,
            left: 20,
            right: 20,
            zIndex: 5,
          }}
        >
          <Group gap={6}>
            {badges.map((b) =>
              b.variant === "gradient" ? (
                <Badge
                  key={b.label}
                  variant="gradient"
                  gradient={{ from: "violet", to: "pink" }}
                  radius="sm"
                  size="sm"
                  style={{ letterSpacing: "0.05em", fontWeight: 700, textTransform: "uppercase" }}
                >
                  {b.label}
                </Badge>
              ) : (
                <Badge
                  key={b.label}
                  variant="outline"
                  color="gray"
                  radius="sm"
                  size="sm"
                  style={{
                    borderColor: "rgba(255,255,255,0.2)",
                    color: "rgba(255,255,255,0.75)",
                    fontWeight: 600,
                    letterSpacing: "0.03em",
                  }}
                >
                  {b.label}
                </Badge>
              )
            )}
            {/* Smart badges */}
            {smartBadges?.slice(0, isMobile ? 2 : 3).map((b) => (
              <Badge
                key={b.label}
                variant="filled"
                radius="sm"
                size="sm"
                style={{
                  background: b.color,
                  color: "#fff",
                  fontWeight: 600,
                  letterSpacing: "0.03em",
                }}
                leftSection={b.icon}
              >
                {b.label}
              </Badge>
            ))}
          </Group>
        </Box>

        {/* Trailer overlay */}
        {showTrailer && trailerKey && (
          <Box
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 20,
              background: "#000",
            }}
          >
            <Box
              component="iframe"
              src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&controls=1&rel=0`}
              style={{
                width: "100%",
                height: "100%",
                border: "none",
              }}
              allow="autoplay; fullscreen"
            />
            <ActionIcon
              variant="filled"
              color="gray"
              radius="xl"
              size="lg"
              style={{
                position: "absolute",
                top: 16,
                right: 16,
                zIndex: 25,
              }}
              onClick={() => setShowTrailer(false)}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </ActionIcon>
          </Box>
        )}

        {/* Info overlay */}
        <motion.div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            padding: isMobile ? "16px 16px 32px" : "24px 24px 48px",
            y: isMobile ? 0 : infoY,
            opacity: isMobile ? 1 : infoOpacity,
          }}
        >
          <Box maw={1280} mx="auto">
            <div
              style={{
                display: "flex",
                gap: isMobile ? 16 : 28,
                alignItems: "flex-end",
              }}
            >
              {/* Poster with 3D tilt */}
              {posterUrl && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  style={{
                    flexShrink: 0,
                    perspective: 800,
                    display: isMobile ? "none" : "block",
                  }}
                >
                  <motion.div
                    ref={posterRef}
                    onMouseMove={handlePosterMove}
                    onMouseLeave={handlePosterLeave}
                    style={{
                      rotateX,
                      rotateY,
                      width: isMobile ? 120 : 200,
                      height: isMobile ? 180 : 300,
                      borderRadius: 14,
                      overflow: "hidden",
                      boxShadow: "0 16px 48px rgba(0,0,0,0.7)",
                      border: "1px solid rgba(255,255,255,0.06)",
                      transition: "box-shadow 0.3s ease",
                      cursor: "pointer",
                    }}
                    whileHover={{
                      boxShadow: "0 20px 60px rgba(0,0,0,0.8)",
                    }}
                  >
                    <Box
                      component="img"
                      src={posterUrl}
                      alt={title}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        pointerEvents: "none",
                      }}
                    />
                  </motion.div>
                </motion.div>
              )}

              <Box style={{ flex: 1, minWidth: 0 }}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                >
                  <Title
                    order={1}
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: isMobile ? "clamp(22px, 6vw, 32px)" : "clamp(28px, 4vw, 52px)",
                      lineHeight: 1.08,
                      textShadow: "0 2px 16px rgba(0,0,0,0.5)",
                      letterSpacing: "-0.01em",
                      textAlign: isMobile ? "center" : "left",
                    }}
                  >
                    {title}
                  </Title>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                >
                  {/* Metadata row — inline chips */}
                  <Group gap="xs" mt={10} justify={isMobile ? "center" : "flex-start"}>
                    <Text size="sm" fw={600} c="white">
                      {year}
                    </Text>
                    {certification && (
                      <>
                        <Text size="sm" c="dimmed">·</Text>
                        <Badge
                          variant="outline"
                          radius="sm"
                          size="sm"
                          color="gray"
                          style={{
                            borderColor: "rgba(255,255,255,0.25)",
                            color: "rgba(255,255,255,0.7)",
                            fontWeight: 600,
                          }}
                        >
                          {certification}
                        </Badge>
                      </>
                    )}
                    {runtime && (
                      <>
                        <Text size="sm" c="dimmed">·</Text>
                        <Text size="sm" c="rgba(255,255,255,0.85)">{runtime}</Text>
                      </>
                    )}
                    <Text size="sm" c="dimmed">·</Text>
                    <Group gap={4}>
                      <Star
                        size={16}
                        fill="var(--mantine-color-yellow-5)"
                        color="var(--mantine-color-yellow-5)"
                      />
                      <Text size="sm" fw={700} c="white">
                        {formattedRating}
                      </Text>
                      <Text size="xs" c="dimmed">/ 10</Text>
                    </Group>
                    {tmdbScore && (
                      <>
                        <Text size="sm" c="dimmed">·</Text>
                        <Badge
                          variant="light"
                          size="sm"
                          radius="sm"
                          color="violet"
                          style={{
                            background: "rgba(124,58,237,0.12)",
                            color: "rgba(196,181,253,0.95)",
                            border: "1px solid rgba(124,58,237,0.18)",
                            fontWeight: 500,
                          }}
                        >
                          TMDb {tmdbScore.toFixed(0)}%
                        </Badge>
                      </>
                    )}
                    {popularity && popularity > 0 && (
                      <>
                        <Text size="sm" c="dimmed">·</Text>
                        <Badge
                          variant="light"
                          size="sm"
                          radius="sm"
                          color="orange"
                          style={{
                            background: "rgba(234,88,12,0.1)",
                            color: "rgba(251,146,60,0.95)",
                            border: "1px solid rgba(234,88,12,0.18)",
                            fontWeight: 500,
                          }}
                          leftSection={<TrendingUp size={10} />}
                        >
                          #{Math.round(popularity)}
                        </Badge>
                      </>
                    )}
                    {imdbId && (
                      <>
                        <Text size="sm" c="dimmed">·</Text>
                        <Badge
                          variant="filled"
                          color="yellow"
                          size="sm"
                          radius="sm"
                          style={{ background: "#f5c518", color: "#000", fontWeight: 700 }}
                        >
                          IMDb
                        </Badge>
                      </>
                    )}
                  </Group>

                  {/* Genre badges */}
                  {genres && genres.length > 0 && (
                    <Group gap={6} mt={10} justify={isMobile ? "center" : "flex-start"}>
                      {genres.map((g) => (
                        <Badge
                          key={g.id}
                          variant="light"
                          radius="xl"
                          size="sm"
                          color="violet"
                          style={{
                            background: "rgba(124,58,237,0.12)",
                            color: "rgba(196,181,253,0.95)",
                            border: "1px solid rgba(124,58,237,0.18)",
                            fontWeight: 500,
                          }}
                        >
                          {g.name}
                        </Badge>
                      ))}
                    </Group>
                  )}

                  {/* Tagline */}
                  {tagline && (
                    <Text
                      size="sm"
                      c="rgba(255,255,255,0.55)"
                      mt={8}
                      fs="italic"
                      ta={isMobile ? "center" : "left"}
                      style={{
                        textShadow: "0 1px 4px rgba(0,0,0,0.4)",
                        maxWidth: 600,
                        fontFamily: "var(--font-display)",
                        fontSize: 15,
                      }}
                    >
                      {tagline}
                    </Text>
                  )}
                </motion.div>

                {/* Action buttons */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                >
                  <Group mt="lg" gap="sm" justify={isMobile ? "center" : "flex-start"}>
                    {onPlayClick ? (
                      <Box
                        component="button"
                        onClick={onPlayClick}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                          padding: "14px 36px",
                          border: "none",
                          borderRadius: 12,
                          cursor: "pointer",
                          background: "linear-gradient(135deg, #7c3aed, #a855f7)",
                          boxShadow: "0 4px 24px rgba(124,58,237,0.4)",
                          color: "white",
                          fontFamily: "inherit",
                          fontSize: isMobile ? 14 : 16,
                          fontWeight: 600,
                          outline: "none",
                          transition: "box-shadow 0.2s, transform 0.15s",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.boxShadow = "0 6px 32px rgba(124,58,237,0.55)";
                          e.currentTarget.style.transform = "translateY(-2px)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.boxShadow = "0 4px 24px rgba(124,58,237,0.4)";
                          e.currentTarget.style.transform = "none";
                        }}
                      >
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                        Play
                      </Box>
                    ) : (
                      <StreamPlayer
                        tmdbId={tmdbId}
                        kind={kind}
                        title={title}
                        posterUrl={backdropUrl}
                        seasons={seasons}
                      />
                    )}

                    {trailerKey && (
                      <Button
                        variant="outline"
                        size={isMobile ? "md" : "lg"}
                        radius="md"
                        style={{
                          borderColor: "rgba(255,255,255,0.2)",
                          color: "white",
                          fontWeight: 600,
                          fontSize: isMobile ? 12 : 14,
                          transition: "border-color 0.2s, background 0.2s",
                        }}
                        leftSection={<Play size={isMobile ? 14 : 18} />}
                        onClick={() => setShowTrailer(true)}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = "rgba(255,255,255,0.4)";
                          e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)";
                          e.currentTarget.style.background = "transparent";
                        }}
                      >
                        Trailer
                      </Button>
                    )}

                    {!isMobile && (
                      <>
                        <Tooltip label={isInWatchlist ? "Remove from Watchlist" : "Add to Watchlist"}>
                          <ActionIcon
                            variant={isInWatchlist ? "filled" : "subtle"}
                            color={isInWatchlist ? "violet" : "gray"}
                            size="lg"
                            radius="xl"
                            onClick={onWatchlist}
                            style={{
                              background: isInWatchlist ? undefined : "rgba(255,255,255,0.08)",
                              backdropFilter: "blur(8px)",
                              WebkitBackdropFilter: "blur(8px)",
                              width: 44,
                              height: 44,
                              transition: "transform 0.15s",
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.1)"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.transform = ""; }}
                          >
                            <Bookmark
                              size={18}
                              fill={isInWatchlist ? "currentColor" : "none"}
                            />
                          </ActionIcon>
                        </Tooltip>

                        <Tooltip label={isFavorited ? "Remove from Favorites" : "Add to Favorites"}>
                          <ActionIcon
                            variant={isFavorited ? "filled" : "subtle"}
                            color={isFavorited ? "red" : "gray"}
                            size="lg"
                            radius="xl"
                            onClick={onFavorite}
                            style={{
                              background: isFavorited ? undefined : "rgba(255,255,255,0.08)",
                              backdropFilter: "blur(8px)",
                              WebkitBackdropFilter: "blur(8px)",
                              width: 44,
                              height: 44,
                              transition: "transform 0.15s",
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.1)"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.transform = ""; }}
                          >
                            <Heart
                              size={18}
                              fill={isFavorited ? "currentColor" : "none"}
                            />
                          </ActionIcon>
                        </Tooltip>

                        <Tooltip label="Share">
                          <ActionIcon
                            variant="subtle"
                            color="gray"
                            size="lg"
                            radius="xl"
                            onClick={handleShare}
                            style={{
                              background: "rgba(255,255,255,0.08)",
                              backdropFilter: "blur(8px)",
                              WebkitBackdropFilter: "blur(8px)",
                              width: 44,
                              height: 44,
                              transition: "transform 0.15s",
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.1)"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.transform = ""; }}
                          >
                            <Share2 size={18} />
                          </ActionIcon>
                        </Tooltip>
                      </>
                    )}
                  </Group>
                </motion.div>

                {/* TMDB Watch Provider buttons */}
                {(() => {
                  const usProviders = watchProviders?.US?.flatrate ?? [];
                  const topTwo = usProviders.slice(0, 2);
                  if (topTwo.length === 0) return null;
                  const totalCount = usProviders.length;
                  const watchUrl = `https://www.themoviedb.org/${kind}/${tmdbId}/watch`;
                  return (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: 0.35 }}
                    >
                      <Group gap="sm" mt="md" justify={isMobile ? "center" : "flex-start"}>
                        {topTwo.map((p) => (
                          <Box
                            key={p.provider_id}
                            component="a"
                            href={watchUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 8,
                              padding: "6px 16px 6px 10px",
                              border: "1px solid rgba(255,255,255,0.1)",
                              borderRadius: 8,
                              background: "rgba(255,255,255,0.04)",
                              backdropFilter: "blur(8px)",
                              WebkitBackdropFilter: "blur(8px)",
                              cursor: "pointer",
                              color: "white",
                              textDecoration: "none",
                              fontSize: 13,
                              fontWeight: 500,
                              transition: "background 0.15s, border-color 0.15s",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = "rgba(255,255,255,0.08)";
                              e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = "rgba(255,255,255,0.04)";
                              e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
                            }}
                          >
                            {p.logo_path && (
                              <Box
                                component="img"
                                src={tmdbImage.logo(p.logo_path, "w92") ?? undefined}
                                alt={p.provider_name}
                                style={{
                                  width: 20,
                                  height: 20,
                                  borderRadius: 4,
                                  objectFit: "cover",
                                }}
                              />
                            )}
                            <span>Watch on {p.provider_name}</span>
                            <ExternalLink size={12} style={{ opacity: 0.5 }} />
                          </Box>
                        ))}
                        {totalCount > 2 && (
                          <Box
                            component="a"
                            href={watchUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                              padding: "6px 12px",
                              border: "1px solid rgba(255,255,255,0.08)",
                              borderRadius: 8,
                              cursor: "pointer",
                              color: "rgba(255,255,255,0.6)",
                              textDecoration: "none",
                              fontSize: 12,
                              fontWeight: 500,
                              transition: "color 0.15s",
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.color = "white"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(255,255,255,0.6)"; }}
                          >
                            View all on TMDB
                            <ChevronRight size={14} />
                          </Box>
                        )}
                      </Group>
                    </motion.div>
                  );
                })()}

                {/* Continue watching bar */}
                {continueWatching && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                  >
                    <Box
                      mt="sm"
                      mx={isMobile ? "auto" : undefined}
                      style={{
                        maxWidth: 400,
                        background: "rgba(255,255,255,0.05)",
                        borderRadius: 10,
                        padding: "10px 14px",
                        backdropFilter: "blur(12px)",
                        WebkitBackdropFilter: "blur(12px)",
                        border: "1px solid rgba(255,255,255,0.04)",
                      }}
                    >
                      <Group justify="space-between" mb={6}>
                        <Text size="xs" c="rgba(255,255,255,0.5)" fw={600}>
                          Continue Watching
                        </Text>
                        <Text size="xs" c="rgba(255,255,255,0.4)">
                          {continueWatching.remaining} remaining
                        </Text>
                      </Group>
                      <Box
                        style={{
                          width: "100%",
                          height: 3,
                          borderRadius: 2,
                          background: "rgba(255,255,255,0.08)",
                          overflow: "hidden",
                        }}
                      >
                        <Box
                          style={{
                            width: `${continueWatching.progress}%`,
                            height: "100%",
                            borderRadius: 2,
                            background: "linear-gradient(90deg, #7c3aed, #a855f7)",
                            transition: "width 0.3s",
                          }}
                        />
                      </Box>
                    </Box>
                  </motion.div>
                )}
              </Box>
            </div>
          </Box>
        </motion.div>
      </Box>
    </>
  );
}
