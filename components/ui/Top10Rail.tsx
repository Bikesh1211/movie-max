"use client";

import { Box, Group, Title } from "@mantine/core";
import Link from "next/link";
import { useCallback, useRef } from "react";
import { MediaImage } from "@/components/ui/MediaImage";
import { useInViewport } from "@/hooks/useInViewport";
import type { MediaCardItem } from "@/lib/media/card-item";
import { useCatalog, type CatalogQuery } from "@/lib/queries/catalog";
import { tmdbImage } from "@/lib/tmdb/client";

interface Top10RailProps {
  title: string;
  query: CatalogQuery;
  noGutter?: boolean;
}

/**
 * The ranked row: an oversized outlined numeral sits behind each poster,
 * bleeding off the left edge of the card.
 *
 * The rank is decoration — the accessible name carries the position, so
 * screen readers hear "1. Dune" rather than a stray digit.
 */
export function Top10Rail({ title, query, noGutter = false }: Top10RailProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const { ref, isInView } = useInViewport<HTMLDivElement>({
    once: true,
    threshold: 0,
    rootMargin: "800px 0px",
  });

  const { items, isLoading } = useCatalog(query, { enabled: isInView, limit: 10 });

  const page = useCallback((direction: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: "smooth" });
  }, []);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        page(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        page(-1);
      }
    },
    [page],
  );

  if (!isLoading && items.length === 0) return null;

  return (
    <Box
      ref={ref}
      component="section"
      aria-label={title}
      style={{ position: "relative", marginBlock: "var(--cine-row-gap)" }}
    >
      <Group px={noGutter ? 0 : "var(--cine-gutter)"} mb={14}>
        <Title order={3} style={{ fontFamily: "var(--font-display)" }}>
          {title}
        </Title>
      </Group>

      <Box
        ref={railRef}
        className="cine-rail"
        role="group"
        tabIndex={0}
        aria-label={`${title} — use left and right arrow keys to scroll`}
        onKeyDown={handleKeyDown}
        style={{ paddingInline: noGutter ? 0 : "var(--cine-gutter)", gap: 8 }}
      >
        {isLoading
          ? Array.from({ length: 6 }, (_, index) => (
              <Box
                key={index}
                aria-hidden
                className="cine-shimmer"
                style={{
                  width: "calc(var(--cine-poster-width) * 1.75)",
                  aspectRatio: "16 / 10",
                  borderRadius: 8,
                }}
              />
            ))
          : items.map((item, index) => (
              <RankedCard key={item.id} item={item} rank={index + 1} />
            ))}
      </Box>
    </Box>
  );
}

function RankedCard({ item, rank }: { item: MediaCardItem; rank: number }) {
  return (
    <Box
      component={Link}
      href={item.href}
      prefetch={false}
      aria-label={`${rank}. ${item.title}`}
      className="cine-lift"
      style={{
        display: "flex",
        alignItems: "flex-end",
        width: "calc(var(--cine-poster-width) * 1.75)",
        textDecoration: "none",
        borderRadius: 8,
      }}
    >
      <Box
        aria-hidden
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "calc(var(--cine-poster-width) * 0.95)",
          lineHeight: 0.78,
          fontWeight: 700,
          color: "#08080c",
          WebkitTextStroke: "3px rgba(255,255,255,0.45)",
          flex: "0 0 auto",
          marginRight: "-4%",
          userSelect: "none",
        }}
      >
        {rank}
      </Box>

      <Box
        style={{
          position: "relative",
          flex: "1 1 auto",
          aspectRatio: "2 / 3",
          borderRadius: 6,
          overflow: "hidden",
          background: "var(--cine-layer-1)",
        }}
      >
        <MediaImage
          src={tmdbImage.poster(item.posterPath, "w342")}
          alt=""
          sizes="(max-width: 600px) 40vw, 200px"
        />
      </Box>
    </Box>
  );
}
