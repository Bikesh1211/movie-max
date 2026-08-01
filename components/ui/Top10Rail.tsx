"use client";

import { Box, Group, Title } from "@mantine/core";
import Link from "next/link";
import { MediaImage } from "@/components/ui/MediaImage";
import { RailArrow } from "@/components/ui/RailArrow";
import { useInViewport } from "@/hooks/useInViewport";
import { usePrefetchIntent } from "@/hooks/usePrefetchIntent";
import { useRailScroll } from "@/hooks/useRailScroll";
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
  const { railProps, page, atStart, atEnd } = useRailScroll();
  const { ref, isInView } = useInViewport<HTMLDivElement>({
    once: true,
    threshold: 0,
    rootMargin: "800px 0px",
  });

  const { items, isLoading } = useCatalog(query, { enabled: isInView, limit: 10 });

  if (!isLoading && items.length === 0) return null;

  const gutter = noGutter ? 0 : "var(--cine-gutter)";

  return (
    <Box
      ref={ref}
      component="section"
      aria-label={title}
      className="cine-rail-shell"
      style={{ position: "relative", marginBlock: "var(--cine-row-gap)" }}
    >
      <Group px={gutter} mb={12}>
        <Title order={2} className="cine-rail-title">
          {title}
        </Title>
      </Group>

      <Box style={{ position: "relative" }}>
        <RailArrow side="left" disabled={atStart} onClick={() => page(-1)} label={title} />
        <RailArrow side="right" disabled={atEnd} onClick={() => page(1)} label={title} />

        <Box
          {...railProps}
          className="cine-rail"
          role="group"
          tabIndex={0}
          aria-label={`${title} — use left and right arrow keys to scroll`}
          style={{ paddingInline: gutter, scrollPaddingInline: gutter }}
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
    </Box>
  );
}

function RankedCard({ item, rank }: { item: MediaCardItem; rank: number }) {
  const { prefetch, intentProps } = usePrefetchIntent();

  return (
    <Box
      component={Link}
      href={item.href}
      prefetch={prefetch}
      {...intentProps}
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
