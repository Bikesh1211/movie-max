import { NextRequest } from "next/server";
import { successResponse } from "@/lib/api/response";
import { getUniverses, getUniverseDetail } from "@/lib/discovery/queries";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");

  if (slug) {
    const universe = await getUniverseDetail(slug);
    if (!universe) return successResponse(null);
    return successResponse(universe);
  }

  const all = await getUniverses();
  return successResponse(all);
}
