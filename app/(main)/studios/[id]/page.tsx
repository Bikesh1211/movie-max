"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  BrowseCatalog,
  FilterPills,
} from "@/components/browse/BrowseCatalog";
import { api } from "@/lib/queries/client";
import type { CatalogQuery } from "@/lib/queries/catalog";

interface Company {
  id: number;
  name: string;
  description: string | null;
  origin_country: string | null;
}

const SORT_OPTIONS = [
  { label: "Most Popular", value: "popularity.desc" },
  { label: "Highest Rated", value: "vote_average.desc" },
  { label: "Newest First", value: "primary_release_date.desc" },
];

export default function StudioDetailPage() {
  const { id } = useParams<{ id: string }>();
  const companyId = Number(id);
  const [sortBy, setSortBy] = useState(SORT_OPTIONS[0].value);

  const { data: company } = useQuery({
    queryKey: ["company", companyId],
    queryFn: () => api<{ data: Company }>(`/api/company/${companyId}`),
    select: (res) => res.data,
    staleTime: Infinity,
    enabled: Number.isInteger(companyId) && companyId > 0,
  });

  const query = useMemo<CatalogQuery>(
    () => ({
      kind: "movie",
      companies: String(companyId),
      sortBy,
      // Rating sorts are meaningless without a vote floor — a single
      // 10/10 vote would otherwise top the list.
      ...(sortBy === "vote_average.desc" ? { minVotes: 100 } : {}),
    }),
    [companyId, sortBy],
  );

  return (
    <BrowseCatalog
      title={company?.name ?? "Studio"}
      description={
        company?.description?.trim() ||
        (company ? `Everything from ${company.name}.` : undefined)
      }
      query={query}
      filters={
        <FilterPills
          label="Sort by"
          options={SORT_OPTIONS}
          value={sortBy}
          onChange={setSortBy}
        />
      }
    />
  );
}
