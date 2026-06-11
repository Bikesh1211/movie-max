"use client";

import { useState } from "react";
import {
  Box,
  Text,
  Image,
  Group,
  Paper,
  Collapse,
  Stack,
  Flex,
} from "@mantine/core";
import { ChevronDown, Clock, Star, Calendar } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { tmdbImage } from "@/lib/tmdb/client";
import { useTVSeasonEpisodes } from "@/lib/queries/tv";
import type { TMDBTVSeason } from "@/lib/tmdb/types";
import type { StreamPlayerHandle } from "@/components/streaming/StreamPlayer";

interface SeasonEpisodeListProps {
  tvId: number;
  seasons: TMDBTVSeason[];
  playerRef: React.RefObject<StreamPlayerHandle | null>;
  onEpisodeWatch?: (seasonNum: number, episodeNum: number) => void;
}

function formatRuntime(minutes: number | null): string {
  if (!minutes) return "";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}

export function SeasonEpisodeList({ tvId, seasons, playerRef, onEpisodeWatch }: SeasonEpisodeListProps) {
  const [expandedSeason, setExpandedSeason] = useState<number | null>(null);

  const visibleSeasons = seasons.filter((s) => s.season_number > 0);

  if (visibleSeasons.length === 0) return null;

  return (
    <Stack gap="xs">
      {visibleSeasons.map((season) => {
        const isExpanded = expandedSeason === season.season_number;
        return (
          <SeasonCard
            key={season.id}
            season={season}
            tvId={tvId}
            isExpanded={isExpanded}
            onToggle={() =>
              setExpandedSeason(isExpanded ? null : season.season_number)
            }
            playerRef={playerRef}
            onEpisodeWatch={onEpisodeWatch}
          />
        );
      })}
    </Stack>
  );
}

function SeasonCard({
  season,
  tvId,
  isExpanded,
  onToggle,
  playerRef,
  onEpisodeWatch,
}: {
  season: TMDBTVSeason;
  tvId: number;
  isExpanded: boolean;
  onToggle: () => void;
  playerRef: React.RefObject<StreamPlayerHandle | null>;
  onEpisodeWatch?: (seasonNum: number, episodeNum: number) => void;
}) {
  const { data: seasonDetail, isLoading } = useTVSeasonEpisodes(
    tvId,
    season.season_number,
  );

  return (
    <Paper
      radius="md"
      style={{
        background: "var(--mantine-color-cineSphereDark-1)",
        border: "1px solid var(--mantine-color-cineSphereDark-3)",
        overflow: "hidden",
        transition: "border-color 0.2s",
      }}
    >
      {/* Season header */}
      <Box
        onClick={onToggle}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "14px 16px",
          cursor: "pointer",
          userSelect: "none",
          transition: "background 0.15s",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "var(--mantine-color-cineSphereDark-2)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "transparent";
        }}
      >
        {season.poster_path ? (
          <Image
            src={tmdbImage.poster(season.poster_path, "w92")}
            alt={season.name}
            w={48}
            h={72}
            radius="sm"
            style={{ objectFit: "cover", flexShrink: 0 }}
          />
        ) : (
          <Box
            style={{
              width: 48,
              height: 72,
              borderRadius: 6,
              background: "var(--mantine-color-cineSphereDark-3)",
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text size="xs" c="dimmed">
              S{season.season_number}
            </Text>
          </Box>
        )}

        <Box style={{ flex: 1, minWidth: 0 }}>
          <Text size="sm" fw={600} lineClamp={1}>
            {season.name}
          </Text>
          <Group gap="xs" mt={2}>
            <Text size="xs" c="dimmed">
              {season.episode_count} {season.episode_count === 1 ? "episode" : "episodes"}
            </Text>
            {season.air_date && (
              <>
                <Text size="xs" c="dimmed">·</Text>
                <Text size="xs" c="dimmed">
                  {season.air_date.slice(0, 4)}
                </Text>
              </>
            )}
          </Group>
        </Box>

        <Box
          style={{
            transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.2s",
            color: "var(--mantine-color-dimmed)",
            flexShrink: 0,
          }}
        >
          <ChevronDown size={18} />
        </Box>
      </Box>

      {/* Episode list */}
      <Collapse expanded={isExpanded}>
        {isLoading && (
          <Box px="md" pb="md">
            <Stack gap="sm">
              {Array.from({ length: 3 }).map((_, i) => (
                <Flex key={i} gap="sm" align="flex-start">
                  <Box
                    style={{
                      width: 140,
                      height: 78,
                      borderRadius: 6,
                      background: "var(--mantine-color-cineSphereDark-3)",
                      flexShrink: 0,
                    }}
                  />
                  <Box style={{ flex: 1 }}>
                    <Box
                      style={{
                        height: 14,
                        width: "60%",
                        borderRadius: 4,
                        background: "var(--mantine-color-cineSphereDark-3)",
                        marginBottom: 8,
                      }}
                    />
                    <Box
                      style={{
                        height: 10,
                        width: "40%",
                        borderRadius: 4,
                        background: "var(--mantine-color-cineSphereDark-3)",
                        marginBottom: 6,
                      }}
                    />
                    <Box
                      style={{
                        height: 10,
                        width: "80%",
                        borderRadius: 4,
                        background: "var(--mantine-color-cineSphereDark-3)",
                      }}
                    />
                  </Box>
                </Flex>
              ))}
            </Stack>
          </Box>
        )}

        {!isLoading && seasonDetail?.episodes && (
          <Box px="md" pb="md">
            <AnimatePresence mode="popLayout">
              <Stack gap="xs">
                {seasonDetail.episodes.map((ep, i) => (
                  <motion.div
                    key={ep.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: i * 0.03 }}
                  >
                    <EpisodeRow
                      episode={ep}
                      playerRef={playerRef}
                      onEpisodeWatch={onEpisodeWatch}
                    />
                  </motion.div>
                ))}
              </Stack>
            </AnimatePresence>
          </Box>
        )}
      </Collapse>
    </Paper>
  );
}

function EpisodeRow({
  episode,
  playerRef,
  onEpisodeWatch,
}: {
  episode: { id: number; name: string; overview: string; still_path: string | null; air_date: string | null; episode_number: number; season_number: number; vote_average: number; runtime: number | null };
  playerRef: React.RefObject<StreamPlayerHandle | null>;
  onEpisodeWatch?: (seasonNum: number, episodeNum: number) => void;
}) {
  const stillUrl = tmdbImage.still(episode.still_path, "w300");
  const rating = episode.vote_average > 0 ? episode.vote_average : null;

  return (
    <Paper
      radius="md"
      p="xs"
      style={{
        display: "flex",
        gap: 12,
        background: "var(--mantine-color-cineSphereDark-2)",
        cursor: "pointer",
        transition: "background 0.15s, transform 0.15s",
        border: "1px solid transparent",
      }}
      onClick={() => {
        playerRef.current?.open(episode.season_number, episode.episode_number);
        onEpisodeWatch?.(episode.season_number, episode.episode_number);
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "var(--mantine-color-cineSphereDark-3)";
        e.currentTarget.style.transform = "translateX(4px)";
        e.currentTarget.style.borderColor = "rgba(124,58,237,0.2)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "var(--mantine-color-cineSphereDark-2)";
        e.currentTarget.style.transform = "none";
        e.currentTarget.style.borderColor = "transparent";
      }}
    >
      {/* Episode still */}
      {stillUrl ? (
        <Box style={{ position: "relative", flexShrink: 0, alignSelf: "flex-start" }}>
          <Image
            src={stillUrl}
            alt={episode.name}
            w={140}
            h={78}
            radius="sm"
            style={{ objectFit: "cover" }}
          />
          <Box
            style={{
              position: "absolute",
              bottom: 4,
              left: 4,
              padding: "2px 6px",
              borderRadius: 4,
              background: "rgba(0,0,0,0.7)",
              fontSize: 11,
              fontWeight: 600,
              color: "white",
              lineHeight: 1.4,
            }}
          >
            EP {episode.episode_number}
          </Box>
        </Box>
      ) : (
        <Box
          style={{
            width: 140,
            height: 78,
            borderRadius: 6,
            background: "var(--mantine-color-cineSphereDark-4)",
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 13,
            fontWeight: 700,
            color: "var(--mantine-color-dimmed)",
          }}
        >
          EP {episode.episode_number}
        </Box>
      )}

      {/* Episode info */}
      <Box style={{ flex: 1, minWidth: 0, alignSelf: "flex-start" }}>
        <Group gap="xs" mb={2}>
          <Text size="sm" fw={600} lineClamp={1}>
            {episode.name}
          </Text>
        </Group>

        {episode.overview && (
          <Text size="xs" c="dimmed" lineClamp={2} mb={6}>
            {episode.overview}
          </Text>
        )}

        <Group gap="md">
          {episode.air_date && (
            <Group gap={4}>
              <Calendar size={12} />
              <Text size="xs" c="dimmed">
                {new Date(episode.air_date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </Text>
            </Group>
          )}
          {episode.runtime != null && episode.runtime > 0 && (
            <Group gap={4}>
              <Clock size={12} />
              <Text size="xs" c="dimmed">
                {formatRuntime(episode.runtime)}
              </Text>
            </Group>
          )}
          {rating && (
            <Group gap={4}>
              <Star size={12} fill="currentColor" color="#f59e0b" />
              <Text size="xs" c="dimmed">
                {rating.toFixed(1)}
              </Text>
            </Group>
          )}
        </Group>
      </Box>
    </Paper>
  );
}
