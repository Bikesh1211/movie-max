import { NextRequest } from "next/server";
import { errorResponse, notFound, successResponse } from "@/lib/api/response";
import { cacheGet, cacheSet } from "@/lib/cache";
import { tmdbFetch } from "@/lib/tmdb/fetch";

interface TMDBCompany {
  id: number;
  name: string;
  description: string | null;
  logo_path: string | null;
  origin_country: string | null;
  headquarters: string | null;
  homepage: string | null;
}

const TTL = 86_400_000; // Studio metadata effectively never changes.

/** Company details for the studio landing pages. */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const companyId = Number(id);
  if (!Number.isInteger(companyId) || companyId <= 0) {
    return errorResponse("Invalid company id", 400);
  }

  const cKey = `tmdb:company:${companyId}`;
  const cached = cacheGet<TMDBCompany>(cKey);
  if (cached) return successResponse(cached, undefined, TTL / 1000);

  try {
    const res = await tmdbFetch(`company/${companyId}`);
    if (res.status === 404) return notFound("Studio not found");
    if (!res.ok) {
      console.error(`[TMDB] company/${companyId} returned ${res.status}`);
      return errorResponse("Failed to fetch studio");
    }
    const data: TMDBCompany = await res.json();
    cacheSet(cKey, data, TTL);
    return successResponse(data, undefined, TTL / 1000);
  } catch (error) {
    console.error(`[TMDB] company/${companyId} failed:`, error);
    return errorResponse("Failed to fetch studio");
  }
}
