import { NextRequest } from "next/server";
import { successResponse, errorResponse, notFound } from "@/lib/api/response";
import type {
  TMDBTVShow,
  TMDBCredits,
  TMDBKeyword,
  TMDBExternalIds,
} from "@/lib/tmdb/types";

interface TMDBTVKeywordsResponse {
  results: TMDBKeyword[];
}

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

async function fetchFromTMDB<T>(endpoint: string): Promise<T> {
  const url = `${TMDB_BASE}/${endpoint}?api_key=${API_KEY}&language=en-US`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`TMDB error: ${res.status}`);
  return res.json();
}

interface TMDBVideosResponse {
  results: { key: string; name: string; site: string; type: string }[];
}

interface TMDBProvidersResponse {
  results: Record<string, {
    flatrate?: { provider_name: string; logo_path: string; provider_id: number }[];
    rent?: { provider_name: string; logo_path: string; provider_id: number }[];
    buy?: { provider_name: string; logo_path: string; provider_id: number }[];
  }>;
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const tvId = Number(id);
  if (isNaN(tvId)) return errorResponse("Invalid TV show ID", 400);

  try {
    const [show, credits, videos, providers, keywords, externalIds] =
      await Promise.all([
        fetchFromTMDB<TMDBTVShow>(`tv/${tvId}`),
        fetchFromTMDB<TMDBCredits>(`tv/${tvId}/credits`),
        fetchFromTMDB<TMDBVideosResponse>(`tv/${tvId}/videos`),
        fetchFromTMDB<TMDBProvidersResponse>(`tv/${tvId}/watch/providers`),
        fetchFromTMDB<TMDBTVKeywordsResponse>(`tv/${tvId}/keywords`),
        fetchFromTMDB<TMDBExternalIds>(`tv/${tvId}/external_ids`),
      ]);

    return successResponse({
      ...show,
      credits,
      videos: videos.results,
      watchProviders: providers.results,
      keywords: keywords.results,
      externalIds,
    });
  } catch {
    return notFound("TV show not found");
  }
}
