"use client";

import { Box, Group, Image, Text, Tooltip } from "@mantine/core";
import Link from "next/link";
import { tmdbImage } from "@/lib/tmdb/client";
import type { TMDBCastMember, TMDBWatchProviders } from "@/lib/tmdb/types";

interface FactRow {
  label: string;
  values: { name: string; href?: string }[];
}

interface DetailFactsProps {
  overview: string;
  cast: TMDBCastMember[];
  /** Directors for a film, creators for a series. */
  authors?: { label: string; names: string[] };
  genres?: { id: number; name: string }[];
  extraFacts?: FactRow[];
  watchProviders?: TMDBWatchProviders | null;
}

const CAST_LIMIT = 6;

/**
 * The information block under the hero: synopsis on the left, the
 * credits and tags that people actually scan for on the right.
 */
export function DetailFacts({
  overview,
  cast,
  authors,
  genres,
  extraFacts = [],
  watchProviders,
}: DetailFactsProps) {
  const rows: FactRow[] = [
    {
      label: "Cast",
      values: cast.slice(0, CAST_LIMIT).map((member) => ({
        name: member.name,
        href: `/person/${member.id}`,
      })),
    },
    ...(genres?.length
      ? [
          {
            label: "Genres",
            values: genres.map((genre) => ({
              name: genre.name,
              href: `/genres/${genre.id}`,
            })),
          },
        ]
      : []),
    ...(authors?.names.length
      ? [{ label: authors.label, values: authors.names.map((name) => ({ name })) }]
      : []),
    ...extraFacts,
  ].filter((row) => row.values.length > 0);

  const streamProviders = watchProviders
    ? Object.values(watchProviders).flatMap((region) => region.flatrate ?? []).slice(0, 6)
    : [];

  return (
    <Box
      component="section"
      px="var(--cine-gutter)"
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1fr)",
        gap: "clamp(24px, 5vw, 64px)",
        alignItems: "start",
      }}
      className="cine-detail-facts"
    >
      <Box>
        {overview && (
          <Text size="lg" style={{ lineHeight: 1.65 }}>
            {overview}
          </Text>
        )}

        {streamProviders.length > 0 && (
          <Box mt="xl">
            <Text size="xs" c="dimmed" tt="uppercase" fw={700} mb={10}>
              Also streaming on
            </Text>
            <Group gap="sm">
              {streamProviders.map((provider, index) => (
                <Tooltip key={`${provider.provider_name}-${index}`} label={provider.provider_name}>
                  <Image
                    src={tmdbImage.logo(provider.logo_path, "w92")}
                    alt={provider.provider_name}
                    w={38}
                    h={38}
                    radius="sm"
                  />
                </Tooltip>
              ))}
            </Group>
          </Box>
        )}
      </Box>

      <Box>
        {rows.map((row) => (
          <Text key={row.label} size="sm" mb={12} style={{ lineHeight: 1.6 }}>
            <Text component="span" c="dimmed" size="sm">
              {row.label}:{" "}
            </Text>
            {row.values.map((value, index) => (
              <Text component="span" key={`${row.label}-${value.name}`} size="sm">
                {value.href ? (
                  <Text
                    component={Link}
                    href={value.href}
                    size="sm"
                    style={{ color: "inherit", textDecoration: "none" }}
                  >
                    {value.name}
                  </Text>
                ) : (
                  value.name
                )}
                {index < row.values.length - 1 ? ", " : ""}
              </Text>
            ))}
          </Text>
        ))}
      </Box>
    </Box>
  );
}
