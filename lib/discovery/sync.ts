import { db } from "@/lib/db";
import {
  genres,
  productionCompanies,
  collections,
  people,
  movieGenres,
  movieCompanies,
  movieCollections,
  movieCast,
  movieCrew,
} from "@/lib/db/schema";
import { tmdbFetch } from "@/lib/tmdb/fetch";
import { eq, inArray, sql } from "drizzle-orm";

export async function syncGenres(): Promise<void> {
  const res = await tmdbFetch("genre/movie/list", { language: "en-US" });
  if (!res.ok) return;
  const data = await res.json();
  for (const g of data.genres || []) {
    await db
      .insert(genres)
      .values({ id: g.id, name: g.name })
      .onConflictDoUpdate({ target: genres.id, set: { name: g.name } });
  }
}

export async function getOrCreateProductionCompany(
  id: number,
  name: string,
  logoPath?: string | null,
  originCountry?: string,
) {
  const existing = await db
    .select()
    .from(productionCompanies)
    .where(eq(productionCompanies.id, id))
    .limit(1);
  if (existing.length) return existing[0];
  const [created] = await db
    .insert(productionCompanies)
    .values({ id, name, logoPath: logoPath || null, originCountry: originCountry || null })
    .returning();
  return created;
}

export async function getOrCreateCollection(
  id: number,
  name: string,
  posterPath?: string | null,
  backdropPath?: string | null,
) {
  const existing = await db
    .select()
    .from(collections)
    .where(eq(collections.id, id))
    .limit(1);
  if (existing.length) return existing[0];
  const detailRes = await tmdbFetch(`collection/${id}`, { language: "en-US" });
  const detail = detailRes.ok ? await detailRes.json() : {};
  const [created] = await db
    .insert(collections)
    .values({
      id,
      name,
      posterPath: posterPath || null,
      backdropPath: backdropPath || null,
      overview: detail.overview || null,
    })
    .returning();
  return created;
}

export async function getOrCreatePerson(id: number, name: string, profilePath?: string | null) {
  const existing = await db
    .select()
    .from(people)
    .where(eq(people.id, id))
    .limit(1);
  if (existing.length) return existing[0];
  const detailRes = await tmdbFetch(`person/${id}`, { language: "en-US" });
  const detail = detailRes.ok ? await detailRes.json() : {};
  const [created] = await db
    .insert(people)
    .values({
      id,
      name,
      profilePath: profilePath || null,
      biography: detail.biography || null,
      knownForDepartment: detail.known_for_department || null,
      popularity: detail.popularity || 0,
    })
    .returning();
  return created;
}

export async function syncMovieRelations(movieId: number) {
  const res = await tmdbFetch(`movie/${movieId}`, {
    language: "en-US",
    append_to_response: "credits",
  });
  if (!res.ok) return;
  const movie = await res.json();

  if (movie.genres) {
    for (const g of movie.genres) {
      await db
        .insert(genres)
        .values({ id: g.id, name: g.name })
        .onConflictDoNothing()
        .execute();
      await db
        .insert(movieGenres)
        .values({ movieId, genreId: g.id })
        .onConflictDoNothing()
        .execute();
    }
  }

  if (movie.production_companies) {
    for (const c of movie.production_companies) {
      await getOrCreateProductionCompany(c.id, c.name, c.logo_path, c.origin_country);
      await db
        .insert(movieCompanies)
        .values({ movieId, companyId: c.id })
        .onConflictDoNothing()
        .execute();
    }
  }

  if (movie.belongs_to_collection) {
    const c = movie.belongs_to_collection;
    await getOrCreateCollection(c.id, c.name, c.poster_path, c.backdrop_path);
    await db
      .insert(movieCollections)
      .values({ movieId, collectionId: c.id })
      .onConflictDoNothing()
      .execute();
  }

  if (movie.credits) {
    const cast = movie.credits.cast || [];
    for (const a of cast.slice(0, 20)) {
      await getOrCreatePerson(a.id, a.name, a.profile_path);
      await db
        .insert(movieCast)
        .values({ movieId, personId: a.id, character: a.character || null, order: a.order || 0 })
        .onConflictDoNothing()
        .execute();
    }
    const crew = movie.credits.crew || [];
    for (const c of crew) {
      await getOrCreatePerson(c.id, c.name, c.profile_path);
      await db
        .insert(movieCrew)
        .values({ movieId, personId: c.id, job: c.job, department: c.department || null })
        .onConflictDoNothing()
        .execute();
    }
  }
}
