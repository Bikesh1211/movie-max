"use client";

import { Stack } from "@mantine/core";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  BrowseCatalog,
  FilterPills,
  type BrowseFilter,
} from "@/components/browse/BrowseCatalog";
import { GENRES } from "@/lib/tmdb/genres";
import type { CatalogQuery } from "@/lib/queries/catalog";

const CATEGORIES: BrowseFilter[] = [
  { label: "Trending", value: "trending" },
  { label: "Popular", value: "popular" },
  { label: "New Releases", value: "now_playing" },
  { label: "Top Rated", value: "top_rated" },
  { label: "Coming Soon", value: "upcoming" },
];

const ALL_GENRES = "all";

export default function MoviesBrowsePage() {
  const searchParams = useSearchParams();
  const [category, setCategory] = useState(
    () => searchParams.get("category") ?? "trending",
  );
  const [genre, setGenre] = useState(() => searchParams.get("genre") ?? ALL_GENRES);

  const genreOptions = useMemo<BrowseFilter[]>(
    () => [
      { label: "All Genres", value: ALL_GENRES },
      ...GENRES.map((item) => ({ label: item.name, value: String(item.id) })),
    ],
    [],
  );

  // Picking a genre switches the request to `discover`, where the
  // curated categories no longer apply.
  const query = useMemo<CatalogQuery>(
    () =>
      genre === ALL_GENRES
        ? { kind: "movie", category }
        : { kind: "movie", genre: Number(genre), sortBy: "popularity.desc" },
    [category, genre],
  );

  return (
    <BrowseCatalog
      title="Movies"
      description="Browse the full catalogue by mood, genre and moment."
      query={query}
      filters={
        <Stack gap="md">
          <FilterPills
            label="Category"
            options={CATEGORIES}
            value={genre === ALL_GENRES ? category : ""}
            onChange={(next) => {
              setGenre(ALL_GENRES);
              setCategory(next);
            }}
          />
          <FilterPills
            label="Genre"
            options={genreOptions}
            value={genre}
            onChange={setGenre}
          />
        </Stack>
      }
    />
  );
}
