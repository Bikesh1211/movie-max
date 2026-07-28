"use client";

import { Box, Group, Select, Text, TextInput, Tooltip } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { Check, Play, Search as SearchIcon } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { MediaImage } from "@/components/ui/MediaImage";
import { useTVSeasonEpisodes } from "@/lib/queries/tv";
import { tmdbImage } from "@/lib/tmdb/client";
import { usePortalTargetProps } from "@/components/streaming/PlayerSurface";
import type { TMDBTVEpisode, TMDBTVSeason } from "@/lib/tmdb/types";

export interface EpisodeProgress {
  season: number;
  episode: number;
  /** 0–100 for the in-progress episode. */
  percent: number;
}

export interface EpisodeListProps {
  tvId: number;
  seasons: TMDBTVSeason[];
  currentSeason: number;
  currentEpisode: number;
  onSelectEpisode: (season: number, episode: number) => void;
  onSeasonChange: (season: number) => void;
  progress?: EpisodeProgress | null;
  /** Tighter rows and no search — used inside the player overlay. */
  compact?: boolean;
}

/** Beyond this a dropdown beats a row of pills. */
const SEGMENTED_LIMIT = 5;
/** Search only earns its keep on long seasons. */
const SEARCH_THRESHOLD = 12;

export function formatEpisodeRuntime(minutes: number | null): string {
  if (!minutes) return "";
  if (minutes < 60) return `${minutes}m`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

function formatAirDate(date: string | null): string {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function hasAired(date: string | null): boolean {
  if (!date) return false;
  return new Date(date).getTime() <= Date.now();
}

/** Formats the label the player header and rows share. */
export function episodeLabel(season: number, episode: number, name?: string): string {
  const code = `S${season}:E${episode}`;
  return name ? `${code} · ${name}` : code;
}

/**
 * Season control plus the episode rows.
 *
 * Extracted from the page section so the in-player overlay can present
 * exactly the same list — switching episodes mid-playback shouldn't mean
 * a different, lesser picker.
 */
export function EpisodeList({
  tvId,
  seasons,
  currentSeason,
  currentEpisode,
  onSelectEpisode,
  onSeasonChange,
  progress = null,
  compact = false,
}: EpisodeListProps) {
  const [filter, setFilter] = useState("");
  const [debouncedFilter] = useDebouncedValue(filter.trim().toLowerCase(), 200);
  // Inside the player these must portal into the fullscreen element.
  const portalTarget = usePortalTargetProps();

  const realSeasons = useMemo(
    () => seasons.filter((season) => season.season_number > 0),
    [seasons],
  );

  const { data: seasonDetail, isLoading } = useTVSeasonEpisodes(tvId, currentSeason);

  const episodes = useMemo(() => {
    const all = seasonDetail?.episodes ?? [];
    if (!debouncedFilter) return all;
    return all.filter(
      (episode) =>
        episode.name.toLowerCase().includes(debouncedFilter) ||
        String(episode.episode_number) === debouncedFilter,
    );
  }, [seasonDetail, debouncedFilter]);

  const activeSeason = realSeasons.find((s) => s.season_number === currentSeason);
  const showSearch = !compact && (activeSeason?.episode_count ?? 0) >= SEARCH_THRESHOLD;

  const handleSeasonChange = useCallback(
    (value: string | null) => {
      if (!value) return;
      setFilter("");
      onSeasonChange(Number(value));
    },
    [onSeasonChange],
  );

  /** Up/Down moves between rows without leaving the keyboard. */
  const handleKeyDown = useCallback((event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const rows = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>("[data-episode-row]:not(:disabled)"),
    );
    const index = rows.indexOf(document.activeElement as HTMLButtonElement);
    if (index === -1) return;
    event.preventDefault();
    const next = event.key === "ArrowDown" ? index + 1 : index - 1;
    rows[Math.max(0, Math.min(rows.length - 1, next))]?.focus();
  }, []);

  if (realSeasons.length === 0) return null;

  return (
    <Box>
      <Group
        justify="space-between"
        align="center"
        wrap="wrap"
        gap="sm"
        mb={compact ? "sm" : "lg"}
      >
        {realSeasons.length > SEGMENTED_LIMIT ? (
          <Select
            value={String(currentSeason)}
            onChange={handleSeasonChange}
            aria-label="Choose a season"
            data={realSeasons.map((season) => ({
              value: String(season.season_number),
              label: `${season.name} (${season.episode_count} ep)`,
            }))}
            allowDeselect={false}
            checkIconPosition="right"
            size="sm"
            w={220}
            comboboxProps={portalTarget}
            styles={{
              input: {
                background: "var(--cine-layer-2)",
                border: "1px solid var(--cine-hairline)",
                fontWeight: 600,
              },
            }}
          />
        ) : (
          <Group gap={6} role="tablist" aria-label="Seasons">
            {realSeasons.map((season) => {
              const active = season.season_number === currentSeason;
              return (
                <Box
                  key={season.id}
                  component="button"
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSeasonChange(String(season.season_number))}
                  style={{
                    padding: "7px 16px",
                    borderRadius: 999,
                    cursor: "pointer",
                    fontWeight: 600,
                    fontSize: 13,
                    whiteSpace: "nowrap",
                    border: active ? "none" : "1px solid var(--cine-hairline)",
                    background: active ? "white" : "var(--cine-layer-1)",
                    color: active ? "#08080c" : "inherit",
                    transition: "background 160ms ease, color 160ms ease",
                  }}
                >
                  {season.name}
                </Box>
              );
            })}
          </Group>
        )}

        <Group gap="sm" wrap="nowrap">
          {activeSeason && (
            <Text size="sm" c="dimmed">
              {activeSeason.episode_count} episode
              {activeSeason.episode_count === 1 ? "" : "s"}
              {activeSeason.air_date ? ` · ${activeSeason.air_date.slice(0, 4)}` : ""}
            </Text>
          )}

          {showSearch && (
            <TextInput
              value={filter}
              onChange={(event) => setFilter(event.currentTarget.value)}
              placeholder="Find an episode"
              aria-label="Filter episodes by title or number"
              size="sm"
              leftSection={<SearchIcon size={15} />}
              styles={{
                root: { width: "clamp(150px, 24vw, 220px)" },
                input: {
                  background: "var(--cine-layer-1)",
                  border: "1px solid var(--cine-hairline)",
                },
              }}
            />
          )}
        </Group>
      </Group>

      {isLoading ? (
        <Box>
          {Array.from({ length: compact ? 3 : 5 }, (_, index) => (
            <Box
              key={index}
              aria-hidden
              style={{
                display: "flex",
                gap: 20,
                padding: "16px 0",
                borderBottom: "1px solid var(--cine-hairline)",
              }}
            >
              <Box
                className="cine-shimmer"
                style={{ width: 150, aspectRatio: "16/9", borderRadius: 6, flexShrink: 0 }}
              />
              <Box style={{ flex: 1 }}>
                <Box className="cine-shimmer" style={{ height: 14, width: "35%", borderRadius: 4 }} />
                <Box className="cine-shimmer" style={{ height: 11, width: "85%", borderRadius: 4, marginTop: 12 }} />
                <Box className="cine-shimmer" style={{ height: 11, width: "60%", borderRadius: 4, marginTop: 6 }} />
              </Box>
            </Box>
          ))}
        </Box>
      ) : episodes.length === 0 ? (
        <Text c="dimmed" py="xl">
          {debouncedFilter
            ? `No episodes in this season match “${filter}”.`
            : "Episode details for this season aren't available yet."}
        </Text>
      ) : (
        <Box role="list" onKeyDown={handleKeyDown}>
          {episodes.map((episode) => (
            <EpisodeRow
              key={episode.id}
              episode={episode}
              compact={compact}
              isCurrent={
                episode.season_number === currentSeason &&
                episode.episode_number === currentEpisode
              }
              resumePercent={
                progress &&
                progress.season === episode.season_number &&
                progress.episode === episode.episode_number
                  ? progress.percent
                  : null
              }
              onSelect={() =>
                onSelectEpisode(episode.season_number, episode.episode_number)
              }
            />
          ))}
        </Box>
      )}
    </Box>
  );
}

function EpisodeRow({
  episode,
  isCurrent,
  resumePercent,
  compact,
  onSelect,
}: {
  episode: TMDBTVEpisode;
  isCurrent: boolean;
  resumePercent: number | null;
  compact: boolean;
  onSelect: () => void;
}) {
  const aired = hasAired(episode.air_date);
  const runtime = formatEpisodeRuntime(episode.runtime);
  const portalTarget = usePortalTargetProps();

  return (
    <Box
      component="button"
      type="button"
      role="listitem"
      data-episode-row
      onClick={onSelect}
      disabled={!aired}
      aria-label={`Play episode ${episode.episode_number}, ${episode.name}`}
      aria-current={isCurrent ? "true" : undefined}
      className="cine-episode-row"
      data-current={isCurrent || undefined}
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: compact ? 14 : "clamp(12px, 2vw, 22px)",
        width: "100%",
        textAlign: "left",
        padding: compact ? "12px" : "16px",
        marginInline: compact ? -12 : -16,
        border: "none",
        borderRadius: 8,
        background: isCurrent ? "var(--cine-layer-2)" : "transparent",
        color: "inherit",
        cursor: aired ? "pointer" : "not-allowed",
        opacity: aired ? 1 : 0.45,
        transition: "background 160ms ease",
      }}
    >
      <Text
        size={compact ? "md" : "lg"}
        c={isCurrent ? "var(--cine-accent-soft)" : "dimmed"}
        fw={isCurrent ? 700 : 500}
        style={{ width: 26, flexShrink: 0, textAlign: "center", lineHeight: 1.7 }}
      >
        {episode.episode_number}
      </Text>

      <Box
        style={{
          position: "relative",
          width: compact ? 108 : "clamp(112px, 16vw, 168px)",
          aspectRatio: "16 / 9",
          flexShrink: 0,
          borderRadius: 6,
          overflow: "hidden",
          background: "var(--cine-layer-2)",
        }}
      >
        <MediaImage
          src={tmdbImage.still(episode.still_path, "w300")}
          alt=""
          sizes="168px"
        />

        {aired && (
          <Box
            aria-hidden
            data-play-affordance
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(0,0,0,0.45)",
              opacity: 0,
              transition: "opacity 180ms ease",
            }}
          >
            <Box
              style={{
                width: 32,
                height: 32,
                borderRadius: 999,
                border: "2px solid white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
              }}
            >
              <Play size={13} fill="currentColor" />
            </Box>
          </Box>
        )}

        {resumePercent !== null && (
          <Box
            style={{
              position: "absolute",
              insetInline: 6,
              bottom: 5,
              height: 3,
              borderRadius: 999,
              background: "rgba(255,255,255,0.35)",
              overflow: "hidden",
            }}
          >
            <Box
              style={{
                width: `${Math.min(100, Math.max(3, resumePercent))}%`,
                height: "100%",
                background: "var(--cine-accent)",
              }}
            />
          </Box>
        )}
      </Box>

      <Box style={{ flex: 1, minWidth: 0 }}>
        <Group justify="space-between" wrap="nowrap" gap="sm" align="baseline">
          <Group gap={8} wrap="nowrap" style={{ minWidth: 0 }}>
            <Text fw={600} lineClamp={1} size={compact ? "sm" : "md"}>
              {episode.name}
            </Text>
            {isCurrent && (
              <Tooltip label="Now playing" {...portalTarget}>
                <Check size={14} color="var(--cine-accent-soft)" aria-label="Now playing" />
              </Tooltip>
            )}
          </Group>
          <Text size="sm" c="dimmed" style={{ whiteSpace: "nowrap" }}>
            {runtime}
          </Text>
        </Group>

        <Text
          size="sm"
          c="dimmed"
          mt={5}
          lineClamp={2}
          style={{ lineHeight: 1.55 }}
        >
          {aired
            ? episode.overview || "No description available yet."
            : `Airs ${formatAirDate(episode.air_date) || "soon"}`}
        </Text>

        {!compact && aired && episode.air_date && (
          <Text size="xs" c="dimmed" mt={6}>
            {formatAirDate(episode.air_date)}
          </Text>
        )}
      </Box>
    </Box>
  );
}
