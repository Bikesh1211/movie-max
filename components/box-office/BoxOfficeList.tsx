"use client";

import { Box, Image, Rating, Text } from "@mantine/core";
import Link from "next/link";
import type { MediaCardItem } from "@/lib/media/card-item";
import { tmdbImage } from "@/lib/tmdb/client";

interface BoxOfficeListProps {
  items: MediaCardItem[];
  loading?: boolean;
}

export function BoxOfficeList({ items, loading }: BoxOfficeListProps) {
  if (loading && items.length === 0) {
    return (
      <Box style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {Array.from({ length: 10 }, (_, i) => (
          <Box
            key={i}
            className="cine-shimmer"
            style={{ height: 64, borderRadius: 10 }}
          />
        ))}
      </Box>
    );
  }

  if (items.length === 0) {
    return (
      <Text ta="center" py={48} c="dimmed" size="lg">
        No titles matched these filters.
      </Text>
    );
  }

  return (
    <Box style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {items.map((item, index) => (
        <Box
          key={`${item.kind}-${item.id}`}
          component={Link}
          href={item.href}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "8px 14px",
            borderRadius: 10,
            background: "var(--cine-layer-1)",
            border: "1px solid var(--cine-hairline)",
            textDecoration: "none",
            transition: "background 160ms ease",
          }}
          className="cine-lift"
        >
          <Text size="sm" fw={700} c="dimmed" style={{ minWidth: 28, textAlign: "right" }}>
            {index + 1}
          </Text>

          <Box style={{ flexShrink: 0, width: 40, height: 60, borderRadius: 6, overflow: "hidden" }}>
            <Image
              src={tmdbImage.poster(item.posterPath, "w92") ?? ""}
              alt=""
              w={40}
              h={60}
              fit="cover"
              fallbackSrc="/placeholder-poster.svg"
            />
          </Box>

          <Box style={{ flex: 1, minWidth: 0 }}>
            <Text size="sm" fw={600} c="white" truncate>
              {item.title}
            </Text>
            <Text size="xs" c="dimmed">
              {item.year}
            </Text>
          </Box>

          {item.rating != null && (
            <Rating
              value={item.rating / 2}
              readOnly
              fractions={2}
              size="sm"
              visibleFrom="xs"
            />
          )}

          <Text size="xs" fw={600} c="yellow" style={{ minWidth: 32, textAlign: "right" }}>
            {item.rating != null ? item.rating.toFixed(1) : "—"}
          </Text>
        </Box>
      ))}
    </Box>
  );
}
