import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api/response";
import { db } from "@/lib/db";
import { tmdbCache } from "@/lib/db/schema";
import { sql } from "drizzle-orm";
import type {
  TMDBPerson,
  TMDBPersonCreditsResponse,
  TMDBPersonImagesResponse,
  TMDBExternalIds,
  TMDBCredits,
  PersonCollaborations,
  PersonCollaborator,
} from "@/lib/tmdb/types";

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;
const COLLAB_CACHE_TTL = 24 * 60 * 60 * 1000; // 24h

async function fetchFromTMDB<T>(endpoint: string): Promise<T> {
  const url = `${TMDB_BASE}/${endpoint}?api_key=${API_KEY}&language=en-US`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`TMDB error: ${res.status}`);
  return res.json();
}

async function getCachedCollabs(
  personId: number,
  fetchFn: () => Promise<PersonCollaborations>,
): Promise<PersonCollaborations> {
  try {
    const key = `person:${personId}:collaborations`;
    const cached = await db
      .select({ value: tmdbCache.value })
      .from(tmdbCache)
      .where(
        sql`${tmdbCache.key} = ${key} AND ${tmdbCache.expiresAt} > NOW()`,
      )
      .limit(1)
      .then((r) => r[0]?.value as PersonCollaborations | undefined);
    if (cached) return cached;

    const data = await fetchFn();

    await db
      .insert(tmdbCache)
      .values({
        key,
        value: data as unknown as Record<string, unknown>,
        expiresAt: new Date(Date.now() + COLLAB_CACHE_TTL),
      })
      .onConflictDoUpdate({
        target: tmdbCache.key,
        set: {
          value: data as unknown as Record<string, unknown>,
          expiresAt: new Date(Date.now() + COLLAB_CACHE_TTL),
        },
      });

    return data;
  } catch {
    // DB unavailable — compute collaborations without caching
    return fetchFn();
  }
}

function computeCollaborations(
  personId: number,
  allCredits: TMDBPersonCreditsResponse,
  projectCredits: { id: number; credits: TMDBCredits }[],
): PersonCollaborations {
  const actors = new Map<number, PersonCollaborator>();
  const directors = new Map<number, PersonCollaborator>();

  const topIds = new Set(
    [...allCredits.cast, ...allCredits.crew]
      .sort((a, b) => b.popularity - a.popularity)
      .slice(0, 10)
      .map((c) => c.id),
  );

  projectCredits
    .filter((pc) => topIds.has(pc.id))
    .forEach(({ credits }) => {
      credits.cast?.forEach((m) => {
        if (m.id === personId) return;
        const entry = actors.get(m.id) || {
          personId: m.id,
          name: m.name,
          profile_path: m.profile_path,
          roles: [] as string[],
          count: 0,
        };
        entry.count++;
        if (!entry.roles.includes("actor")) entry.roles.push("actor");
        actors.set(m.id, entry);
      });

      credits.crew?.forEach((m) => {
        if (m.id === personId) return;
        if (m.job === "Director") {
          const entry = directors.get(m.id) || {
            personId: m.id,
            name: m.name,
            profile_path: m.profile_path,
            roles: [] as string[],
            count: 0,
          };
          entry.count++;
          if (!entry.roles.includes("director")) entry.roles.push("director");
          directors.set(m.id, entry);
        }
        if (m.job !== "Director") {
          const entry = actors.get(m.id) || {
            personId: m.id,
            name: m.name,
            profile_path: m.profile_path,
            roles: [] as string[],
            count: 0,
          };
          entry.count++;
          if (!entry.roles.includes(m.job)) entry.roles.push(m.job);
          actors.set(m.id, entry);
        }
      });
    });

  return {
    coActors: [...actors.values()]
      .sort((a, b) => b.count - a.count)
      .slice(0, 10),
    frequentDirectors: [...directors.values()]
      .sort((a, b) => b.count - a.count)
      .slice(0, 5),
  };
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const personId = Number(id);
    if (isNaN(personId)) return errorResponse("Invalid person ID", 400);

    const [person, combinedCredits, externalIds, images] = await Promise.all([
      fetchFromTMDB<TMDBPerson>(`person/${personId}`),
      fetchFromTMDB<TMDBPersonCreditsResponse>(`person/${personId}/combined_credits`),
      fetchFromTMDB<TMDBExternalIds>(`person/${personId}/external_ids`),
      fetchFromTMDB<TMDBPersonImagesResponse>(`person/${personId}/images`),
    ]);

    const collaborations = await getCachedCollabs(personId, async () => {
      const seen = new Set<number>();
      const topCredits = [
        ...combinedCredits.cast,
        ...combinedCredits.crew,
      ]
        .filter((c) => {
          if (seen.has(c.id)) return false;
          seen.add(c.id);
          return true;
        })
        .sort((a, b) => b.popularity - a.popularity)
        .slice(0, 10);

      const results = await Promise.allSettled(
        topCredits.map((credit) =>
          fetchFromTMDB<TMDBCredits>(
            `${credit.media_type}/${credit.id}/credits`,
          ).then((credits) => ({ id: credit.id, credits })),
        ),
      );

      const projectCredits = results
        .filter((r): r is PromiseFulfilledResult<{ id: number; credits: TMDBCredits }> => r.status === "fulfilled")
        .map((r) => r.value);

      return computeCollaborations(personId, combinedCredits, projectCredits);
    });

    return successResponse({
      person: {
        id: person.id,
        name: person.name,
        biography: person.biography,
        profile_path: person.profile_path,
        birthday: person.birthday,
        deathday: person.deathday,
        place_of_birth: person.place_of_birth,
        known_for_department: person.known_for_department,
        also_known_as: person.also_known_as,
        gender: person.gender,
        popularity: person.popularity,
        imdb_id: person.imdb_id,
        homepage: person.homepage,
      },
      combinedCredits,
      externalIds,
      images: images.profiles.slice(0, 30),
      collaborations,
    });
  } catch {
    return errorResponse("Failed to fetch person", 500);
  }
}
