"use client";

import { Stack } from "@mantine/core";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  BrowseCatalog,
  FilterPills,
  type BrowseFilter,
} from "@/components/browse/BrowseCatalog";
import { TV_GENRES } from "@/lib/tmdb/genres";
import type { CatalogQuery } from "@/lib/queries/catalog";

const CATEGORIES: BrowseFilter[] = [
  { label: "Trending", value: "trending" },
  { label: "Popular", value: "popular" },
  { label: "On The Air", value: "on_the_air" },
  { label: "Airing Today", value: "airing_today" },
  { label: "Top Rated", value: "top_rated" },
];

const ALL_GENRES = "all";

export default function TVBrowsePage() {
  const searchParams = useSearchParams();
  const [category, setCategory] = useState(
    () => searchParams.get("category") ?? "trending",
  );
  const [genre, setGenre] = useState(() => searchParams.get("genre") ?? ALL_GENRES);
  const language = searchParams.get("language");

  const genreOptions = useMemo<BrowseFilter[]>(
    () => [
      { label: "All Genres", value: ALL_GENRES },
      ...TV_GENRES.map((item) => ({ label: item.name, value: String(item.id) })),
    ],
    [],
  );

  const query = useMemo<CatalogQuery>(
    () =>
      genre === ALL_GENRES
        ? { kind: "tv", category }
        : {
            kind: "tv",
            genre: Number(genre),
            sortBy: "popularity.desc",
            ...(language ? { language } : {}),
          },
    [category, genre, language],
  );

  return (
    <BrowseCatalog
      title="TV Shows"
      description="Series worth committing to — from the ones everyone's watching to the quiet greats."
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
