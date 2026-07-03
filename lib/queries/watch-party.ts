import { api } from "./client";

export interface CreatePartyInput {
  movieTvId: number;
  kind: "movie" | "tv";
  season?: number;
  episode?: number;
  inviteUserIds?: string[];
}

export function createWatchParty(input: CreatePartyInput) {
  return api<{ data: { id: string } }>("/api/watch-parties", {
    method: "POST",
    body: JSON.stringify(input),
    headers: { "Content-Type": "application/json" },
  }).then((r) => r.data);
}
