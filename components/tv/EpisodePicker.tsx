"use client";

import { useState } from "react";
import {
  Box,
  Text,
  Image,
  Group,
  Stack,
  Modal,
  ScrollArea,
  Paper,
} from "@mantine/core";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Clock, Star } from "lucide-react";
import { tmdbImage } from "@/lib/tmdb/client";
import { useTVSeasonEpisodes } from "@/lib/queries/tv";
import type { TMDBTVSeason } from "@/lib/tmdb/types";
import type { StreamPlayerHandle } from "@/components/streaming/StreamPlayer";

interface EpisodePickerProps {
  opened: boolean;
  onClose: () => void;
  tvId: number;
  seasons: TMDBTVSeason[];
  showName: string;
  playerRef: React.RefObject<StreamPlayerHandle | null>;
}

export function EpisodePicker({
  opened,
  onClose,
  tvId,
  seasons,
  showName,
  playerRef,
}: EpisodePickerProps) {
  const [selectedSeason, setSelectedSeason] = useState<number>(
    [...seasons].reverse().find((s) => s.season_number > 0)?.season_number ?? 1,
  );
  const [selectedEpisode, setSelectedEpisode] = useState<number | null>(null);

  const { data: seasonDetail, isLoading } = useTVSeasonEpisodes(
    tvId,
    selectedSeason,
  );

  const visibleSeasons = seasons.filter((s) => s.season_number > 0);

  const currentSeason = visibleSeasons.find(
    (s) => s.season_number === selectedSeason,
  );

  const handleWatch = () => {
    if (selectedEpisode == null) return;
    onClose();
    playerRef.current?.open(selectedSeason, selectedEpisode);
  };

  return (
    <Modal.Root opened={opened} onClose={onClose} size="xl" centered>
      <Modal.Overlay blur={8} backgroundOpacity={0.6} />
      <Modal.Content
        style={{
          background: "#12121a",
          border: "1px solid rgba(255,255,255,0.06)",
          borderRadius: 16,
          overflow: "hidden",
          maxHeight: "80vh",
        }}
      >
        <Modal.Header
          style={{
            background: "transparent",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
            padding: "16px 20px",
          }}
        >
          <Box>
            <Text fw={600} size="lg">
              {showName}
            </Text>
            <Text size="xs" c="dimmed">
              Choose a season and episode to watch
            </Text>
          </Box>
          <Modal.CloseButton />
        </Modal.Header>

        <Box style={{ display: "flex", minHeight: 320 }}>
          {/* Season sidebar */}
          <Box
            style={{
              width: 200,
              flexShrink: 0,
              borderRight: "1px solid rgba(255,255,255,0.06)",
              background: "rgba(0,0,0,0.2)",
            }}
          >
            <ScrollArea h={400} type="never">
              <Stack gap={0} p="xs">
                {visibleSeasons.map((s) => {
                  const isActive = s.season_number === selectedSeason;
                  return (
                    <Box
                      key={s.id}
                      onClick={() => {
                        setSelectedSeason(s.season_number);
                        setSelectedEpisode(null);
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        padding: "10px 12px",
                        borderRadius: 8,
                        cursor: "pointer",
                        transition: "background 0.15s",
                        background: isActive
                          ? "rgba(124,58,237,0.12)"
                          : "transparent",
                        border: isActive
                          ? "1px solid rgba(124,58,237,0.25)"
                          : "1px solid transparent",
                      }}
                    >
                      {s.poster_path ? (
                        <Image
                          src={tmdbImage.poster(s.poster_path, "w92")}
                          alt={s.name}
                          w={36}
                          h={54}
                          radius="sm"
                          style={{ objectFit: "cover", flexShrink: 0 }}
                        />
                      ) : (
                        <Box
                          style={{
                            width: 36,
                            height: 54,
                            borderRadius: 6,
                            background: "var(--mantine-color-cineSphereDark-3)",
                            flexShrink: 0,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 11,
                            fontWeight: 700,
                            color: "var(--mantine-color-dimmed)",
                          }}
                        >
                          S{s.season_number}
                        </Box>
                      )}
                      <Box style={{ minWidth: 0 }}>
                        <Text size="xs" fw={isActive ? 600 : 400} lineClamp={1}>
                          {s.name}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {s.episode_count} eps
                        </Text>
                      </Box>
                    </Box>
                  );
                })}
              </Stack>
            </ScrollArea>
          </Box>

          {/* Episode list */}
          <Box style={{ flex: 1, minWidth: 0 }}>
            <Box
              px="md"
              py="sm"
              style={{
                borderBottom: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <Group justify="space-between">
                <Text size="sm" fw={600}>
                  {currentSeason?.name} — Episodes
                </Text>
                <Text size="xs" c="dimmed">
                  {seasonDetail?.episodes?.length ?? "—"} episodes
                </Text>
              </Group>
            </Box>

            <ScrollArea h={340} type="never">
              {isLoading && (
                <Stack px="md" py="md" gap="sm">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Box
                      key={i}
                      style={{
                        display: "flex",
                        gap: 12,
                        padding: 10,
                        borderRadius: 8,
                      }}
                    >
                      <Box
                        style={{
                          width: 100,
                          height: 56,
                          borderRadius: 6,
                          background: "var(--mantine-color-cineSphereDark-3)",
                          flexShrink: 0,
                        }}
                      />
                      <Box style={{ flex: 1 }}>
                        <Box
                          style={{
                            height: 12,
                            width: "70%",
                            borderRadius: 4,
                            background: "var(--mantine-color-cineSphereDark-3)",
                            marginBottom: 6,
                          }}
                        />
                        <Box
                          style={{
                            height: 10,
                            width: "40%",
                            borderRadius: 4,
                            background: "var(--mantine-color-cineSphereDark-3)",
                          }}
                        />
                      </Box>
                    </Box>
                  ))}
                </Stack>
              )}

              {!isLoading && seasonDetail?.episodes && (
                <AnimatePresence mode="popLayout">
                  <Stack px="sm" py="sm" gap={4}>
                    {seasonDetail.episodes.map((ep, i) => {
                      const isSelected = selectedEpisode === ep.episode_number;
                      return (
                        <motion.div
                          key={ep.id}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.15, delay: i * 0.02 }}
                        >
                          <Paper
                            p="xs"
                            radius="md"
                            onClick={() => setSelectedEpisode(ep.episode_number)}
                            onDoubleClick={handleWatch}
                            style={{
                              display: "flex",
                              gap: 10,
                              alignItems: "center",
                              cursor: "pointer",
                              background: isSelected
                                ? "rgba(124,58,237,0.1)"
                                : "transparent",
                              border: isSelected
                                ? "1px solid rgba(124,58,237,0.3)"
                                : "1px solid transparent",
                              transition: "background 0.12s, border-color 0.12s",
                            }}
                            onMouseEnter={(e) => {
                              if (!isSelected) {
                                e.currentTarget.style.background =
                                  "var(--mantine-color-cineSphereDark-2)";
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (!isSelected) {
                                e.currentTarget.style.background = "transparent";
                              }
                            }}
                          >
                            {/* Episode number badge */}
                            <Box
                              style={{
                                width: 32,
                                height: 32,
                                borderRadius: "50%",
                                background: isSelected
                                  ? "linear-gradient(135deg, #7c3aed, #a855f7)"
                                  : "var(--mantine-color-cineSphereDark-3)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                flexShrink: 0,
                                fontSize: 12,
                                fontWeight: 700,
                                color: isSelected ? "white" : "var(--mantine-color-dimmed)",
                              }}
                            >
                              {ep.episode_number}
                            </Box>

                            {ep.still_path && (
                              <Image
                                src={tmdbImage.still(ep.still_path, "w185")}
                                alt=""
                                w={80}
                                h={45}
                                radius="sm"
                                style={{ objectFit: "cover", flexShrink: 0 }}
                              />
                            )}

                            <Box style={{ flex: 1, minWidth: 0 }}>
                              <Text size="sm" fw={600} lineClamp={1}>
                                {ep.name}
                              </Text>
                              {ep.overview && (
                                <Text size="xs" c="dimmed" lineClamp={1}>
                                  {ep.overview}
                                </Text>
                              )}
                              <Group gap="sm" mt={2}>
                                {ep.runtime != null && ep.runtime > 0 && (
                                  <Group gap={3}>
                                    <Clock size={10} />
                                    <Text size="xs" c="dimmed">
                                      {Math.floor(ep.runtime / 60)}h {ep.runtime % 60}m
                                    </Text>
                                  </Group>
                                )}
                                {ep.vote_average > 0 && (
                                  <Group gap={3}>
                                    <Star size={10} fill="#f59e0b" color="#f59e0b" />
                                    <Text size="xs" c="dimmed">
                                      {ep.vote_average.toFixed(1)}
                                    </Text>
                                  </Group>
                                )}
                                {ep.air_date && (
                                  <Text size="xs" c="dimmed">
                                    {new Date(ep.air_date).toLocaleDateString("en-US", {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    })}
                                  </Text>
                                )}
                              </Group>
                            </Box>

                            {isSelected && (
                              <Box
                                style={{
                                  width: 28,
                                  height: 28,
                                  borderRadius: "50%",
                                  background: "linear-gradient(135deg, #7c3aed, #a855f7)",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  flexShrink: 0,
                                }}
                              >
                                <Play size={12} fill="white" color="white" />
                              </Box>
                            )}
                          </Paper>
                        </motion.div>
                      );
                    })}
                  </Stack>
                </AnimatePresence>
              )}
            </ScrollArea>
          </Box>
        </Box>

        {/* Footer with watch button */}
        <Box
          p="md"
          style={{
            borderTop: "1px solid rgba(255,255,255,0.06)",
            display: "flex",
            justifyContent: "flex-end",
            gap: 12,
          }}
        >
          <Box
            component="button"
            onClick={onClose}
            style={{
              padding: "10px 20px",
              borderRadius: 8,
              border: "1px solid rgba(255,255,255,0.1)",
              background: "transparent",
              color: "rgba(255,255,255,0.7)",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 600,
              fontFamily: "inherit",
            }}
          >
            Cancel
          </Box>
          <Box
            component="button"
            onClick={handleWatch}
            style={{
              padding: "10px 24px",
              borderRadius: 8,
              border: "none",
              background: !selectedEpisode
                ? "var(--mantine-color-cineSphereDark-3)"
                : "linear-gradient(135deg, #7c3aed, #a855f7)",
              color: !selectedEpisode ? "var(--mantine-color-dimmed)" : "white",
              cursor: !selectedEpisode ? "not-allowed" : "pointer",
              fontSize: 13,
              fontWeight: 600,
              fontFamily: "inherit",
              display: "flex",
              alignItems: "center",
              gap: 8,
              opacity: !selectedEpisode ? 0.5 : 1,
              transition: "opacity 0.15s",
            }}
            disabled={!selectedEpisode}
          >
            <Play size={14} fill="white" color="white" />
            {selectedEpisode
              ? `Watch S${selectedSeason} E${selectedEpisode}`
              : "Select an episode"}
          </Box>
        </Box>
      </Modal.Content>
    </Modal.Root>
  );
}
