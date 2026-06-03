import { NextRequest } from "next/server";
import { successResponse } from "@/lib/api/response";
import { getTrendingCompanies, getMoviesByCompany } from "@/lib/discovery/queries";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (id) {
    const companyId = Number(id);
    const limit = Math.min(Number(searchParams.get("limit")) || 20, 50);
    const offset = Math.max(Number(searchParams.get("offset")) || 0, 0);
    const movies = await getMoviesByCompany(companyId, limit, offset);
    return successResponse(movies);
  }

  const studioOnly = searchParams.get("studioOnly") === "true";
  const companies = await getTrendingCompanies(50, studioOnly);
  return successResponse(companies);
}
