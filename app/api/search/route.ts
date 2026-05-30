import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api/response";

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

const SEARCH_ENDPOINTS: Record<string, string> = {
  all: "search/multi",
  movie: "search/movie",
  tv: "search/tv",
  person: "search/person",
};

function ttlForType(type: string): number {
  return type === "all" ? 60_000 : 120_000;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query");
  const type = searchParams.get("type") || "all";
  const page = String(Number(searchParams.get("page")) || 1);

  if (!query) {
    return errorResponse("Query parameter is required", 400);
  }

  const endpoint = SEARCH_ENDPOINTS[type];
  if (!endpoint) {
    return errorResponse(`Invalid search type: ${type}`, 400);
  }

  const params = new URLSearchParams({
    api_key: API_KEY!,
    language: "en-US",
    query,
    page,
  });

  if (type === "all") {
    params.set("include_adult", "false");
  }

  try {
    const url = `${TMDB_BASE}/${endpoint}?${params}`;
    const res = await fetch(url, {
      headers: { accept: "application/json" },
      next: { revalidate: ttlForType(type) / 1000 },
    });

    if (!res.ok) {
      const text = await res.text();
      console.error(`TMDB search error (${res.status}):`, text);
      return errorResponse("Search failed", res.status as 500 | 400 | 404);
    }

    const data = await res.json();
    return successResponse(data.results || [], {
      page: data.page,
      totalPages: data.total_pages,
      total: data.total_results,
    }, ttlForType(type) / 1000);
  } catch (error) {
    console.error("Search API error:", error);
    return errorResponse("Internal server error", 500);
  }
}
