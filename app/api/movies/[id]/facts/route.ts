import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api/response";
import { searchMoviePage, extractMovieFacts } from "@/lib/wikipedia/client";

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const movieId = Number(id);
  if (isNaN(movieId)) return errorResponse("Invalid movie ID", 400);

  try {
    const movieRes = await fetch(
      `${TMDB_BASE}/movie/${movieId}?api_key=${API_KEY}&language=en-US`,
    );
    if (!movieRes.ok) return errorResponse("Movie not found", 404);
    const movie = await movieRes.json();

    const title: string = movie.title;
    const year: string = movie.release_date?.slice(0, 4) || "";

    const page = await searchMoviePage(title, year);
    if (!page) {
      return successResponse({ facts: [], source: null });
    }

    const facts = await extractMovieFacts(page.title, title);

    return successResponse({
      facts,
      source: {
        name: "Wikipedia",
        url: `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title)}`,
      },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return errorResponse(`Failed to fetch movie facts: ${message}`, 500);
  }
}
