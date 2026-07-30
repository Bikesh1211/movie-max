"use client";

import { Box, Group, Image, Text } from "@mantine/core";
import Link from "next/link";
import type { MediaCardItem } from "@/lib/media/card-item";
import { tmdbImage } from "@/lib/tmdb/client";

interface BoxOfficeListProps {
  items: MediaCardItem[];
  loading?: boolean;
}

function formatCurrency(value: number): string {
  if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(1)}B`;
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(0)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value}`;
}

function percent(value: number): string {
  return `${(value * 100).toFixed(0)}%`;
}

export function BoxOfficeList({ items, loading }: BoxOfficeListProps) {
  if (loading && items.length === 0) {
    return (
      <Box style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {Array.from({ length: 10 }, (_, i) => (
          <Box
            key={i}
            className="cine-shimmer"
            style={{ height: 72, borderRadius: 10 }}
          />
        ))}
      </Box>
    );
  }

  if (items.length === 0) {
    return (
      <Text ta="center" py={48} c="dimmed" size="lg">
        No box office data available
      </Text>
    );
  }

  return (
    <Box style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {items.map((item) => {
        const revenue = item.revenue ?? 0;
        const budget = item.budget ?? 0;
        const profit = revenue - budget;
        const roi = budget > 0 ? revenue / budget : 0;

        return (
          <Box
            key={`${item.kind}-${item.id}`}
            component={Link}
            href={item.href}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "10px 14px",
              borderRadius: 10,
              background: "var(--cine-layer-1)",
              border: "1px solid var(--cine-hairline)",
              textDecoration: "none",
              transition: "background 160ms ease",
            }}
            className="cine-lift"
          >
            <Text size="sm" fw={700} c="dimmed" style={{ minWidth: 28, textAlign: "right" }}>
              {items.indexOf(item) + 1}
            </Text>

            <Box style={{ flexShrink: 0, width: 44, height: 66, borderRadius: 6, overflow: "hidden" }}>
              <Image
                src={tmdbImage.poster(item.posterPath, "w92") ?? ""}
                alt=""
                w={44}
                h={66}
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

            <Box visibleFrom="xs" style={{ textAlign: "right", minWidth: 80 }}>
              <Text size="xs" c="dimmed">
                Budget
              </Text>
              <Text size="sm" fw={600} c={budget > 0 ? "white" : "dimmed"}>
                {budget > 0 ? formatCurrency(budget) : "—"}
              </Text>
            </Box>

            <Box visibleFrom="sm" style={{ textAlign: "right", minWidth: 80 }}>
              <Text size="xs" c="dimmed">
                Revenue
              </Text>
              <Text size="sm" fw={600} c={revenue > 0 ? "white" : "dimmed"}>
                {revenue > 0 ? formatCurrency(revenue) : "—"}
              </Text>
            </Box>

            <Box visibleFrom="sm" style={{ textAlign: "right", minWidth: 80 }}>
              <Text size="xs" c="dimmed">
                Profit
              </Text>
              <Text
                size="sm"
                fw={600}
                c={profit > 0 ? "var(--cine-accent-soft)" : "dimmed"}
              >
                {profit !== 0 ? formatCurrency(profit) : "—"}
              </Text>
            </Box>

            <Box visibleFrom="md" style={{ textAlign: "right", minWidth: 56 }}>
              <Text size="xs" c="dimmed">
                ROI
              </Text>
              <Text size="sm" fw={600} c={roi > 1 ? "var(--cine-accent-soft)" : "dimmed"}>
                {roi > 0 ? percent(roi) : "—"}
              </Text>
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}
