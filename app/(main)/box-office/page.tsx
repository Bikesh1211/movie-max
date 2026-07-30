"use client";

import { Select, Stack } from "@mantine/core";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  BrowseCatalog,
  type BrowseFilter,
} from "@/components/browse/BrowseCatalog";
import type { CatalogQuery } from "@/lib/queries/catalog";

const SORT_OPTIONS: BrowseFilter[] = [
  { label: "Highest Grossing", value: "revenue.desc" },
  { label: "Highest Budget", value: "budget.desc" },
  { label: "Most Popular", value: "popularity.desc" },
  { label: "Newest First", value: "primary_release_date.desc" },
];

/** Years from 1970 to current year, descending. */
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

  const query = useMemo<CatalogQuery>(
    () => ({
      kind: "movie",
      sortBy,
      minVotes: 500,
      ...(year !== "all" ? { releasedAfter: `${year}-01-01`, releasedBefore: `${year}-12-31` } : {}),
    }),
    [sortBy, year],
  );

  return (
    <BrowseCatalog
      title="Box Office"
      description="The highest-grossing movies of all time, ranked by worldwide revenue."
      query={query}
      filters={
        <Stack gap="md">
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
      }
    />
  );
}
