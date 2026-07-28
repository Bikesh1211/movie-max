"use client";

import { Box, Title } from "@mantine/core";
import { EpisodeList, type EpisodeListProps } from "@/components/tv/EpisodeList";

export type { EpisodeProgress } from "@/components/tv/EpisodeList";

type EpisodesSectionProps = Omit<EpisodeListProps, "compact">;

/** The page-level Episodes block. The list itself is shared with the player. */
export function EpisodesSection(props: EpisodesSectionProps) {
  if (props.seasons.filter((season) => season.season_number > 0).length === 0) {
    return null;
  }

  return (
    <Box component="section" px="var(--cine-gutter)" mt="var(--cine-row-gap)">
      <Title order={2} mb="lg" style={{ fontFamily: "var(--font-display)" }}>
        Episodes
      </Title>
      <EpisodeList {...props} />
    </Box>
  );
}
