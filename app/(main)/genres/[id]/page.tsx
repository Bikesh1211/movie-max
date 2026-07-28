"use client";

import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  BrowseCatalog,
  FilterPills,
} from "@/components/browse/BrowseCatalog";
import { GENRES, TV_GENRES } from "@/lib/tmdb/genres";
import type { CatalogQuery } from "@/lib/queries/catalog";

const KIND_OPTIONS = [
  { label: "Movies", value: "movie" },
  { label: "TV Shows", value: "tv" },
];

export default function GenreDetailPage() {
  const { id } = useParams<{ id: string }>();
  const genreId = Number(id);
  const [kind, setKind] = useState<"movie" | "tv">("movie");

  const name = useMemo(() => {
    const source = kind === "movie" ? GENRES : TV_GENRES;
    return source.find((genre) => genre.id === genreId)?.name ?? "Genre";
  }, [genreId, kind]);

  const query = useMemo<CatalogQuery>(
    () => ({ kind, genre: genreId, sortBy: "popularity.desc" }),
    [kind, genreId],
  );

  return (
    <BrowseCatalog
      title={name}
      description={`The best of ${name.toLowerCase()}, ranked by what people are actually watching.`}
      query={query}
      filters={
        <FilterPills
          label="Media type"
          options={KIND_OPTIONS}
          value={kind}
          onChange={(next) => setKind(next as "movie" | "tv")}
        />
      }
    />
  );
}
