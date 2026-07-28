"use client";

import { Box, Button, Group, Text, Title } from "@mantine/core";
import { useEffect } from "react";
import { Film } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { MediaGrid } from "@/components/ui/MediaGrid";
import { useInViewport } from "@/hooks/useInViewport";
import { useCatalogInfinite, type CatalogQuery } from "@/lib/queries/catalog";

export interface BrowseFilter {
  label: string;
  value: string;
}

interface BrowseCatalogProps {
  title: string;
  description?: string;
  query: CatalogQuery;
  /** Rendered above the grid; the page owns the selection state. */
  filters?: React.ReactNode;
}

/**
 * The shared browse surface behind /movies, /tv, /genres and /studios.
 *
 * Pages supply a catalog query and their own filter controls; paging,
 * skeletons, empty states and layout are handled once here.
 */
export function BrowseCatalog({
  title,
  description,
  query,
  filters,
}: BrowseCatalogProps) {
  const { items, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useCatalogInfinite(query);

  // Load the next page as the sentinel approaches the viewport.
  const { ref, isInView } = useInViewport<HTMLDivElement>({
    threshold: 0,
    rootMargin: "600px 0px",
  });

  useEffect(() => {
    if (isInView && hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [isInView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <Box component="main" px="var(--cine-gutter)" pt="clamp(24px, 4vh, 48px)" pb={96}>
      <Title order={1} style={{ fontFamily: "var(--font-display)" }}>
        {title}
      </Title>
      {description && (
        <Text c="dimmed" mt={8} size="lg">
          {description}
        </Text>
      )}

      {filters && <Box mt="xl">{filters}</Box>}

      <Box mt={36}>
        {!isLoading && items.length === 0 ? (
          <EmptyState
            icon={Film}
            title="Nothing here yet"
            message="No titles matched these filters. Try widening them or picking a different genre."
          />
        ) : (
          <MediaGrid items={items} loading={isLoading} />
        )}
      </Box>

      <Box ref={ref} mt="xl" ta="center" style={{ minHeight: 1 }}>
        {isFetchingNextPage && (
          <Text size="sm" c="dimmed">
            Loading more…
          </Text>
        )}
        {!hasNextPage && items.length > 0 && (
          <Text size="sm" c="dimmed">
            That&rsquo;s everything.
          </Text>
        )}
      </Box>
    </Box>
  );
}

/** Pill row used for category and genre filters across browse pages. */
export function FilterPills({
  options,
  value,
  onChange,
  label,
}: {
  options: BrowseFilter[];
  value: string;
  onChange: (next: string) => void;
  label: string;
}) {
  return (
    <Group
      gap={8}
      wrap="nowrap"
      role="group"
      aria-label={label}
      style={{ overflowX: "auto", paddingBottom: 6 }}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Button
            key={option.value}
            onClick={() => onChange(option.value)}
            size="sm"
            variant={active ? "filled" : "default"}
            aria-pressed={active}
            styles={{
              root: {
                flexShrink: 0,
                ...(active
                  ? {}
                  : {
                      background: "var(--cine-layer-1)",
                      border: "1px solid var(--cine-hairline)",
                    }),
              },
            }}
          >
            {option.label}
          </Button>
        );
      })}
    </Group>
  );
}
