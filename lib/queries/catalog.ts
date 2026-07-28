import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { api } from "./client";
import {
  toCardItems,
  type MediaCardItem,
  type MediaKind,
} from "@/lib/media/card-item";
import type {
  TMDBMovieListItem,
  TMDBSearchPersonResult,
  TMDBTVListItem,
} from "@/lib/tmdb/types";

/**
 * A declarative description of any content rail or grid in the app.
 *
 * Every field maps onto a whitelisted query param understood by
 * `/api/movies`, `/api/tv` and `/api/people`, so a row is data rather
 * than a bespoke component.
 */
export interface CatalogQuery {
  kind: MediaKind;
  category?: string;
  genre?: number;
  keywords?: string;
  companies?: string;
  networks?: string;
  language?: string;
  sortBy?: string;
  minVotes?: number;
  minRating?: number;
  releasedAfter?: string;
  releasedBefore?: string;
  firstAirAfter?: string;
  page?: number;
}

const ENDPOINTS: Record<MediaKind, string> = {
  movie: "/api/movies",
  tv: "/api/tv",
  person: "/api/people",
};

export function catalogSearchParams(query: CatalogQuery): URLSearchParams {
  const params = new URLSearchParams();
  if (query.category) params.set("category", query.category);
  if (query.genre) params.set("genre", String(query.genre));
  if (query.keywords) params.set("keywords", query.keywords);
  if (query.companies) params.set("companies", query.companies);
  if (query.networks) params.set("networks", query.networks);
  if (query.language) params.set("language", query.language);
  if (query.sortBy) params.set("sort_by", query.sortBy);
  if (query.minVotes) params.set("min_votes", String(query.minVotes));
  if (query.minRating) params.set("min_rating", String(query.minRating));
  if (query.releasedAfter) params.set("released_after", query.releasedAfter);
  if (query.releasedBefore) params.set("released_before", query.releasedBefore);
  if (query.firstAirAfter) params.set("first_air_after", query.firstAirAfter);
  if (query.page && query.page > 1) params.set("page", String(query.page));
  return params;
}

export function catalogUrl(query: CatalogQuery): string {
  const search = catalogSearchParams(query).toString();
  return `${ENDPOINTS[query.kind]}${search ? `?${search}` : ""}`;
}

type CatalogResponse =
  | { data: TMDBMovieListItem[] }
  | { data: TMDBTVListItem[] }
  | { data: TMDBSearchPersonResult[] };

export const catalogKeys = {
  all: ["catalog"] as const,
  list: (query: CatalogQuery) => [...catalogKeys.all, query] as const,
  infinite: (query: CatalogQuery) =>
    [...catalogKeys.all, "infinite", query] as const,
};

interface PagedCatalogResponse {
  data: TMDBMovieListItem[] | TMDBTVListItem[] | TMDBSearchPersonResult[];
  page: number;
  totalPages: number;
}

/** TMDB refuses page numbers past 500 regardless of `total_pages`. */
const MAX_TMDB_PAGE = 500;

/** Page-by-page catalog loading for the browse and genre surfaces. */
export function useCatalogInfinite(query: CatalogQuery) {
  const result = useInfiniteQuery({
    queryKey: catalogKeys.infinite(query),
    queryFn: ({ pageParam }) =>
      api<PagedCatalogResponse>(catalogUrl({ ...query, page: pageParam })),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const next = lastPage.page + 1;
      if (next > Math.min(lastPage.totalPages, MAX_TMDB_PAGE)) return undefined;
      return next;
    },
    staleTime: 300_000,
  });

  const items: MediaCardItem[] =
    result.data?.pages.flatMap((page) => toCardItems(page.data, query.kind)) ?? [];

  return {
    items,
    isLoading: result.isLoading,
    isFetchingNextPage: result.isFetchingNextPage,
    hasNextPage: result.hasNextPage,
    fetchNextPage: result.fetchNextPage,
    isError: result.isError,
  };
}

interface UseCatalogOptions {
  /** Rails below the fold pass `false` until they scroll into view. */
  enabled?: boolean;
  limit?: number;
}

export function useCatalog(
  query: CatalogQuery,
  { enabled = true, limit }: UseCatalogOptions = {},
) {
  const result = useQuery({
    queryKey: catalogKeys.list(query),
    queryFn: () => api<CatalogResponse>(catalogUrl(query)),
    select: (res): MediaCardItem[] => {
      const items = toCardItems(res.data, query.kind);
      return limit ? items.slice(0, limit) : items;
    },
    enabled,
    staleTime: query.kind === "person" ? 3_600_000 : 300_000,
  });

  return {
    items: result.data ?? [],
    isLoading: result.isLoading || (!enabled && !result.data),
    isError: result.isError,
  };
}
