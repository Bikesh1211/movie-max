import { useQuery } from "@tanstack/react-query";
import { api } from "./client";
import type { TitlePreview } from "@/lib/tmdb/preview";
import type { MediaKind } from "@/lib/media/card-item";

/** Trailers and certifications don't move — keep them for the session. */
const PREVIEW_STALE_MS = 60 * 60 * 1000;

export const previewKeys = {
  all: ["preview"] as const,
  detail: (kind: MediaKind, id: number) => [...previewKeys.all, kind, id] as const,
};

/**
 * The extra facts a card shows once it has been opened.
 *
 * Only runs when `enabled` flips true — that is, when a pointer has
 * actually rested on the card — so a row of twenty titles costs nothing
 * until one of them is inspected. Results are cached per title, so
 * re-opening the same card is instant.
 */
export function useTitlePreview(kind: MediaKind, id: number, enabled: boolean) {
  return useQuery({
    queryKey: previewKeys.detail(kind, id),
    queryFn: () =>
      api<{ data: TitlePreview }>(`/api/preview/${kind}/${id}`).then((res) => res.data),
    enabled: enabled && (kind === "movie" || kind === "tv"),
    staleTime: PREVIEW_STALE_MS,
    gcTime: PREVIEW_STALE_MS,
    retry: false,
  });
}
