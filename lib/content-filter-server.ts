import { db } from "@/lib/db";
import { movies } from "@/lib/db/schema";
import { inArray } from "drizzle-orm";
import { DEFAULT_MAX_RATING, shouldShowMovie } from "./content-filter";

interface TMDBResult {
  id: number;
  adult?: boolean;
  media_type?: string;
}

export async function filterTMDBResults<T extends TMDBResult>(
  results: T[],
  maxRating: string | null | undefined,
): Promise<T[]> {
  const max = maxRating ?? DEFAULT_MAX_RATING;

  const movieIds = results
    .filter((r) => r.media_type !== "person")
    .map((r) => r.id)
    .filter(Boolean);

  const certMap: Record<number, string | null> = {};

  if (movieIds.length > 0) {
    try {
      const rows = await db
        .select({ id: movies.id, certification: movies.certification })
        .from(movies)
        .where(inArray(movies.id, movieIds));

      for (const row of rows) {
        certMap[row.id] = row.certification;
      }
    } catch {
      // DB unavailable — skip certification lookup, fall back to adult flag
    }
  }

  return results.filter((r) => {
    if (r.media_type === "person") return true;

    const cert = certMap[r.id];
    if (cert !== undefined) {
      return shouldShowMovie(cert, max);
    }

    if (r.adult !== undefined) {
      return r.adult !== true || max === "NC-17";
    }

    return true;
  });
}
