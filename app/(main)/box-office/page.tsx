"use client";

import { Box, SegmentedControl, Select, Stack, Text, Title } from "@mantine/core";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Film } from "lucide-react";
import { BoxOfficeList } from "@/components/box-office/BoxOfficeList";
import {
  BrowseCatalog,
  type BrowseFilter,
} from "@/components/browse/BrowseCatalog";
import { EmptyState } from "@/components/ui/EmptyState";
import { MediaGrid } from "@/components/ui/MediaGrid";
import { useInViewport } from "@/hooks/useInViewport";
import { useCatalogInfinite, type CatalogQuery } from "@/lib/queries/catalog";

type ViewMode = "posters" | "numbers";

const SORT_OPTIONS: BrowseFilter[] = [
  { label: "Highest Grossing", value: "revenue.desc" },
  { label: "Highest Budget", value: "budget.desc" },
  { label: "Most Popular", value: "popularity.desc" },
  { label: "Newest First", value: "primary_release_date.desc" },
];

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS: BrowseFilter[] = [
  { label: "All Years", value: "all" },
  ...Array.from({ length: CURRENT_YEAR - 1969 }, (_, i) => ({
    label: String(CURRENT_YEAR - i),
    value: String(CURRENT_YEAR - i),
  })),
];

export default function BoxOfficePage() {
  const searchParams = useSearchParams();
  const [sortBy, setSortBy] = useState(
    () => searchParams.get("sort_by") ?? "revenue.desc",
  );
  const [year, setYear] = useState(() => searchParams.get("year") ?? "all");
  const [view, setView] = useState<ViewMode>("posters");

  const query = useMemo<CatalogQuery>(
    () => ({
      kind: "movie",
      sortBy,
      minVotes: 500,
      ...(year !== "all" ? { releasedAfter: `${year}-01-01`, releasedBefore: `${year}-12-31` } : {}),
    }),
    [sortBy, year],
  );

  const { items, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useCatalogInfinite(query);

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
        Box Office
      </Title>
      <Text c="dimmed" mt={8} size="lg">
        The highest-grossing movies of all time, ranked by worldwide revenue.
      </Text>

      <Stack gap="md" mt="xl">
        <SegmentedControl
          value={view}
          onChange={(value) => setView(value as ViewMode)}
          data={[
            { label: "Posters", value: "posters" },
            { label: "Box Office", value: "numbers" },
          ]}
          radius="xl"
          fullWidth
          styles={{ root: { background: "var(--cine-layer-1)" } }}
        />

        <Select
          label="Sort by"
          value={sortBy}
          onChange={(value) => value && setSortBy(value)}
          data={SORT_OPTIONS.map((o) => ({ label: o.label, value: o.value }))}
          variant="filled"
          radius="md"
          styles={{
            input: {
              background: "var(--cine-layer-1)",
              border: "1px solid var(--cine-hairline)",
            },
          }}
        />
        <Select
          label="Year"
          value={year}
          onChange={(value) => value && setYear(value)}
          data={YEAR_OPTIONS.map((o) => ({ label: o.label, value: o.value }))}
          variant="filled"
          radius="md"
          styles={{
            input: {
              background: "var(--cine-layer-1)",
              border: "1px solid var(--cine-hairline)",
            },
          }}
        />
      </Stack>

      <Box mt={36}>
        {view === "posters" ? (
          !isLoading && items.length === 0 ? (
            <EmptyState
              icon={Film}
              title="Nothing here yet"
              message="No titles matched these filters. Try widening them or picking a different year."
            />
          ) : (
            <MediaGrid items={items} loading={isLoading} />
          )
        ) : (
          <BoxOfficeList items={items} loading={isLoading} />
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
