import { NextRequest, NextResponse } from "next/server";

const TMDB_IMG_BASE = "https://image.tmdb.org/t/p";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const path = searchParams.get("path");
  const size = searchParams.get("size") || "original";

  if (!path) {
    return new NextResponse("Missing path parameter", { status: 400 });
  }

  const imageUrl = `${TMDB_IMG_BASE}/${size}${path}`;
  const res = await fetch(imageUrl, {
    headers: { Referer: "https://www.themoviedb.org/" },
  });

  if (!res.ok) {
    return new NextResponse("Image not found", { status: 404 });
  }

  const blob = await res.blob();
  return new NextResponse(blob, {
    headers: {
      "Content-Type": res.headers.get("Content-Type") || "image/jpeg",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
