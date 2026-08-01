"use client";

import { Box } from "@mantine/core";
import { useInViewport } from "@/hooks/useInViewport";
import { MediaRail } from "@/components/ui/MediaRail";
import { useCatalog, type CatalogQuery } from "@/lib/queries/catalog";
import type { PosterCardShape } from "@/components/ui/PosterCard";

interface CatalogRailProps {
  title: string;
  query: CatalogQuery;
  href?: string;
  description?: string;
  shape?: PosterCardShape;
  variant?: "title" | "poster";
  limit?: number;
  /** The first rail on a page fetches immediately and eager-loads artwork. */
  eager?: boolean;
  /** When true, lets a parent container handle horizontal padding. */
  noGutter?: boolean;
}

/**
 * A content rail bound to a catalog query.
 *
 * Rails below the fold don't fetch until they're within a screen of the
 * viewport, so a home page with twenty rows costs one request on load
 * instead of twenty.
 */
export function CatalogRail({
  title,
  query,
  href,
  description,
  shape = "poster",
  variant = "title",
  limit = 20,
  eager = false,
  noGutter = false,
}: CatalogRailProps) {
  const { ref, isInView } = useInViewport<HTMLDivElement>({
    once: true,
    threshold: 0,
    rootMargin: "800px 0px",
  });

  const enabled = eager || isInView;
  const { items, isLoading } = useCatalog(query, { enabled, limit });

  return (
    // No minHeight here: the rail reserves its own full height while
    // pending, so the page is as tall on first paint as it will ever be.
    <Box ref={ref}>
      <MediaRail
        title={title}
        description={description}
        items={items}
        loading={isLoading}
        placeholder={!enabled}
        shape={shape}
        variant={variant}
        href={href}
        eager={eager}
        noGutter={noGutter}
      />
    </Box>
  );
}
