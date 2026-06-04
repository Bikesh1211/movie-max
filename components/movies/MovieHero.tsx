"use client";

import { useState } from "react";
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
import {
  Play,
  Bookmark,
  Heart,
  Share2,
  Star,
  Info,
} from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { StreamPlayer } from "@/components/streaming/StreamPlayer";
import type { TMDBGenre, TMDBTVSeason } from "@/lib/tmdb/types";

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

  /** Trailer video key (YouTube) */
  trailerKey?: string | null;

  /** Callbacks */
  onFavorite?: () => void;
  onWatchlist?: () => void;
  onShare?: () => void;
  isFavorited?: boolean;
  isInWatchlist?: boolean;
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
  onFavorite,
  onWatchlist,
  onShare,
  isFavorited,
  isInWatchlist,
}: MovieHeroProps) {
  const [showTrailer, setShowTrailer] = useState(false);
  const { scrollY } = useScroll();
  const backdropScale = useTransform(scrollY, [0, 400], [1, 1.15]);
  const backdropOpacity = useTransform(scrollY, [0, 300], [1, 0.3]);
  const infoY = useTransform(scrollY, [0, 300], [0, 60]);

  const formattedRating = rating > 0 ? rating.toFixed(1) : "—";

  return (
    <>
      <Box
        style={{
          position: "relative",
          width: "100%",
          height: "85vh",
          minHeight: 560,
          maxHeight: 900,
          overflow: "hidden",
        }}
      >
        {/* Animated backdrop with parallax */}
        <motion.div
          style={{
            position: "absolute",
            inset: 0,
            scale: backdropScale,
            opacity: backdropOpacity,
          }}
        >
          {backdropUrl ? (
            <Box
              component="img"
              src={backdropUrl}
              alt={title}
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
                background: "var(--mantine-color-cineSphereDark-2)",
              }}
            />
          )}
        </motion.div>

        {/* Gradient overlays */}
        <Box
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(
              to top,
              var(--mantine-color-body) 0%,
              rgba(0,0,0,0.6) 40%,
              rgba(0,0,0,0.3) 70%,
              rgba(0,0,0,0.1) 100%
            )`,
          }}
        />
        <Box
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 160,
            background:
              "linear-gradient(rgba(0,0,0,0.6) 0%, transparent 100%)",
          }}
        />

        {/* Top badges */}
        <Box
          style={{
            position: "absolute",
            top: 16,
            left: 16,
            right: 16,
            display: "flex",
            justifyContent: "space-between",
            zIndex: 5,
          }}
        >
          <Group gap={6}>
            <Badge
              variant="gradient"
              gradient={{ from: "violet", to: "pink" }}
              radius="sm"
              size="sm"
              style={{ letterSpacing: "0.05em", fontWeight: 600 }}
            >
              4K UHD
            </Badge>
            <Badge
              variant="outline"
              color="gray"
              radius="sm"
              size="sm"
              style={{
                borderColor: "rgba(255,255,255,0.25)",
                color: "rgba(255,255,255,0.8)",
              }}
            >
              Dolby Atmos
            </Badge>
            <Badge
              variant="outline"
              color="gray"
              radius="sm"
              size="sm"
              style={{
                borderColor: "rgba(255,255,255,0.25)",
                color: "rgba(255,255,255,0.8)",
              }}
            >
              HDR10
            </Badge>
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

        {/* Info overlay that scrolls up on scroll */}
        <motion.div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            padding: "24px 24px 40px",
            y: infoY,
          }}
        >
          <Box maw={1280} mx="auto">
            <div
              style={{
                display: "flex",
                gap: 28,
                alignItems: "flex-end",
              }}
            >
              {/* Poster */}
              {posterUrl && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                >
                  <Box
                    visibleFrom="sm"
                    style={{
                      flexShrink: 0,
                      width: 200,
                      height: 300,
                      borderRadius: 14,
                      overflow: "hidden",
                      boxShadow: "0 12px 40px rgba(0,0,0,0.7)",
                      border: "1px solid rgba(255,255,255,0.06)",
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
                      }}
                    />
                  </Box>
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
                      fontSize: "clamp(28px, 4vw, 48px)",
                      lineHeight: 1.1,
                      textShadow: "0 2px 12px rgba(0,0,0,0.5)",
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
                  {/* Metadata row */}
                  <Group gap="xs" mt={8}>
                    <Text size="sm" fw={600}>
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
                          }}
                        >
                          {certification}
                        </Badge>
                      </>
                    )}
                    {runtime && (
                      <>
                        <Text size="sm" c="dimmed">·</Text>
                        <Text size="sm">{runtime}</Text>
                      </>
                    )}
                    <Text size="sm" c="dimmed">·</Text>
                    <Group gap={4}>
                      <Star
                        size={16}
                        fill="var(--mantine-color-yellow-5)"
                        color="var(--mantine-color-yellow-5)"
                      />
                      <Text size="sm" fw={700}>
                        {formattedRating}
                      </Text>
                      <Text size="xs" c="dimmed">
                        / 10
                      </Text>
                    </Group>
                    {imdbId && (
                      <>
                        <Text size="sm" c="dimmed">·</Text>
                        <Badge
                          variant="filled"
                          color="yellow"
                          size="sm"
                          radius="sm"
                          style={{ background: "#f5c518", color: "#000", fontWeight: 600 }}
                        >
                          IMDb
                        </Badge>
                      </>
                    )}
                  </Group>

                  {/* Genre badges */}
                  {genres && genres.length > 0 && (
                    <Group gap={6} mt={8}>
                      {genres.map((g) => (
                        <Badge
                          key={g.id}
                          variant="light"
                          radius="xl"
                          size="sm"
                          color="violet"
                          style={{
                            background: "rgba(124,58,237,0.15)",
                            color: "rgba(196,181,253,0.95)",
                            border: "1px solid rgba(124,58,237,0.2)",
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
                      c="dimmed"
                      mt={6}
                      fs="italic"
                      style={{
                        textShadow: "0 1px 4px rgba(0,0,0,0.4)",
                        maxWidth: 600,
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
                  <Group mt="lg" gap="sm">
                    <StreamPlayer
                      tmdbId={tmdbId}
                      kind={kind}
                      title={title}
                      backdropUrl={backdropUrl}
                      seasons={seasons}
                    />

                    {/* Watch Trailer */}
                    {trailerKey && (
                      <Button
                        variant="outline"
                        size="lg"
                        radius="md"
                        style={{
                          borderColor: "rgba(255,255,255,0.2)",
                          color: "white",
                          fontWeight: 600,
                          fontSize: 14,
                        }}
                        leftSection={<Play size={18} />}
                        onClick={() => setShowTrailer(true)}
                      >
                        Trailer
                      </Button>
                    )}

                    {/* Watchlist */}
                    <Tooltip label={isInWatchlist ? "Remove from Watchlist" : "Add to Watchlist"}>
                      <ActionIcon
                        variant={isInWatchlist ? "filled" : "subtle"}
                        color={isInWatchlist ? "violet" : "gray"}
                        size="lg"
                        radius="xl"
                        onClick={onWatchlist}
                        style={{
                          background: isInWatchlist
                            ? undefined
                            : "rgba(255,255,255,0.08)",
                          backdropFilter: "blur(8px)",
                          width: 44,
                          height: 44,
                        }}
                      >
                        <Bookmark
                          size={18}
                          fill={isInWatchlist ? "currentColor" : "none"}
                        />
                      </ActionIcon>
                    </Tooltip>

                    {/* Favorite */}
                    <Tooltip label={isFavorited ? "Remove from Favorites" : "Add to Favorites"}>
                      <ActionIcon
                        variant={isFavorited ? "filled" : "subtle"}
                        color={isFavorited ? "red" : "gray"}
                        size="lg"
                        radius="xl"
                        onClick={onFavorite}
                        style={{
                          background: isFavorited
                            ? undefined
                            : "rgba(255,255,255,0.08)",
                          backdropFilter: "blur(8px)",
                          width: 44,
                          height: 44,
                        }}
                      >
                        <Heart
                          size={18}
                          fill={isFavorited ? "currentColor" : "none"}
                        />
                      </ActionIcon>
                    </Tooltip>

                    {/* Share */}
                    <Tooltip label="Share">
                      <ActionIcon
                        variant="subtle"
                        color="gray"
                        size="lg"
                        radius="xl"
                        onClick={onShare}
                        style={{
                          background: "rgba(255,255,255,0.08)",
                          backdropFilter: "blur(8px)",
                          width: 44,
                          height: 44,
                        }}
                      >
                        <Share2 size={18} />
                      </ActionIcon>
                    </Tooltip>

                    {/* More info — tagline/overview expand */}
                    <Tooltip label="More Info">
                      <ActionIcon
                        variant="subtle"
                        color="gray"
                        size="lg"
                        radius="xl"
                        style={{
                          background: "rgba(255,255,255,0.08)",
                          backdropFilter: "blur(8px)",
                          width: 44,
                          height: 44,
                        }}
                      >
                        <Info size={18} />
                      </ActionIcon>
                    </Tooltip>
                  </Group>
                </motion.div>

                {/* Continue watching bar */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                >
                  <Box
                    mt="sm"
                    style={{
                      maxWidth: 400,
                      background: "rgba(255,255,255,0.06)",
                      borderRadius: 8,
                      padding: "8px 12px",
                      backdropFilter: "blur(8px)",
                    }}
                  >
                    <Group justify="space-between" mb={4}>
                      <Text size="xs" c="dimmed" fw={600}>
                        Continue Watching
                      </Text>
                      <Text size="xs" c="dimmed">
                        46m remaining
                      </Text>
                    </Group>
                    <Box
                      style={{
                        width: "100%",
                        height: 4,
                        borderRadius: 2,
                        background: "rgba(255,255,255,0.1)",
                        overflow: "hidden",
                      }}
                    >
                      <Box
                        style={{
                          width: "67%",
                          height: "100%",
                          borderRadius: 2,
                          background:
                            "linear-gradient(90deg, #7c3aed, #a855f7)",
                          transition: "width 0.3s",
                        }}
                      />
                    </Box>
                  </Box>
                </motion.div>
              </Box>
            </div>
          </Box>
        </motion.div>
      </Box>
    </>
  );
}
