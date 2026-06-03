import { db } from "@/lib/db";
import {
  genres,
  productionCompanies,
  collections,
  people,
  universes,
  entityFollows,
  movieGenres,
  movieCompanies,
  movieCollections,
  movieCast,
  movieCrew,
  universeCollections,
  reviews,
  movies,
} from "@/lib/db/schema";
import { eq, desc, count, sql, and, inArray } from "drizzle-orm";

export async function getTrendingGenres(limit = 10) {
  return db
    .select({
      id: genres.id,
      name: genres.name,
      movieCount: count(movieGenres.movieId),
    })
    .from(genres)
    .innerJoin(movieGenres, eq(genres.id, movieGenres.genreId))
    .groupBy(genres.id)
    .orderBy(desc(count(movieGenres.movieId)))
    .limit(limit);
}

export async function getTrendingCompanies(limit = 10, studioOnly = false) {
  const cond = studioOnly ? eq(productionCompanies.isStudio, true) : sql`1=1`;
  return db
    .select({
      id: productionCompanies.id,
      name: productionCompanies.name,
      logoPath: productionCompanies.logoPath,
      isStudio: productionCompanies.isStudio,
      movieCount: count(movieCompanies.movieId),
    })
    .from(productionCompanies)
    .innerJoin(movieCompanies, eq(productionCompanies.id, movieCompanies.companyId))
    .where(cond)
    .groupBy(productionCompanies.id)
    .orderBy(desc(count(movieCompanies.movieId)))
    .limit(limit);
}

export async function getTrendingCollections(limit = 10) {
  return db
    .select({
      id: collections.id,
      name: collections.name,
      posterPath: collections.posterPath,
      movieCount: count(movieCollections.movieId),
    })
    .from(collections)
    .innerJoin(movieCollections, eq(collections.id, movieCollections.collectionId))
    .groupBy(collections.id)
    .orderBy(desc(count(movieCollections.movieId)))
    .limit(limit);
}

export async function getTrendingPeople(limit = 10, role?: "actor" | "director") {
  if (role === "director") {
    return db
      .select({
        id: people.id,
        name: people.name,
        profilePath: people.profilePath,
        popularity: people.popularity,
        movieCount: count(sql`DISTINCT ${movieCrew.movieId}`),
      })
      .from(people)
      .innerJoin(
        movieCrew,
        and(eq(people.id, movieCrew.personId), eq(movieCrew.job, "Director")),
      )
      .groupBy(people.id)
      .orderBy(desc(people.popularity))
      .limit(limit);
  }
  return db
    .select({
      id: people.id,
      name: people.name,
      profilePath: people.profilePath,
      popularity: people.popularity,
      movieCount: count(sql`DISTINCT ${movieCast.movieId}`),
    })
    .from(people)
    .innerJoin(movieCast, eq(people.id, movieCast.personId))
    .groupBy(people.id)
    .orderBy(desc(people.popularity))
    .limit(limit);
}

export async function getMoviesByGenre(genreId: number, limit = 20, offset = 0) {
  return db
    .select({
      id: movies.id,
      title: movies.title,
      posterPath: movies.posterPath,
      releaseDate: movies.releaseDate,
      voteAverage: movies.voteAverage,
    })
    .from(movies)
    .innerJoin(movieGenres, eq(movies.id, movieGenres.movieId))
    .where(eq(movieGenres.genreId, genreId))
    .orderBy(desc(movies.voteAverage))
    .limit(limit)
    .offset(offset);
}

export async function getMoviesByCompany(companyId: number, limit = 20, offset = 0) {
  return db
    .select({
      id: movies.id,
      title: movies.title,
      posterPath: movies.posterPath,
      releaseDate: movies.releaseDate,
      voteAverage: movies.voteAverage,
    })
    .from(movies)
    .innerJoin(movieCompanies, eq(movies.id, movieCompanies.movieId))
    .where(eq(movieCompanies.companyId, companyId))
    .orderBy(desc(movies.voteAverage))
    .limit(limit)
    .offset(offset);
}

export async function getMoviesByCollection(collectionId: number) {
  return db
    .select({
      id: movies.id,
      title: movies.title,
      posterPath: movies.posterPath,
      releaseDate: movies.releaseDate,
      voteAverage: movies.voteAverage,
    })
    .from(movies)
    .innerJoin(movieCollections, eq(movies.id, movieCollections.movieId))
    .where(eq(movieCollections.collectionId, collectionId))
    .orderBy(desc(movies.releaseDate));
}

export async function getMoviesByPerson(personId: number, role?: "cast" | "crew") {
  if (role === "crew") {
    return db
      .select({
        id: movies.id,
        title: movies.title,
        posterPath: movies.posterPath,
        releaseDate: movies.releaseDate,
        voteAverage: movies.voteAverage,
        job: movieCrew.job,
      })
      .from(movies)
      .innerJoin(movieCrew, eq(movies.id, movieCrew.movieId))
      .where(eq(movieCrew.personId, personId))
      .orderBy(desc(movies.releaseDate));
  }
  return db
    .select({
      id: movies.id,
      title: movies.title,
      posterPath: movies.posterPath,
      releaseDate: movies.releaseDate,
      voteAverage: movies.voteAverage,
      character: movieCast.character,
    })
    .from(movies)
    .innerJoin(movieCast, eq(movies.id, movieCast.movieId))
    .where(eq(movieCast.personId, personId))
    .orderBy(desc(movies.releaseDate));
}

export async function getUniverses() {
  return db
    .select({
      id: universes.id,
      name: universes.name,
      slug: universes.slug,
      description: universes.description,
      logoUrl: universes.logoUrl,
      bannerUrl: universes.bannerUrl,
      color: universes.color,
      collectionCount: count(sql`DISTINCT ${universeCollections.collectionId}`),
    })
    .from(universes)
    .leftJoin(universeCollections, eq(universes.id, universeCollections.universeId))
    .groupBy(universes.id)
    .orderBy(universes.name);
}

export async function getUniverseDetail(slug: string) {
  const [universe] = await db
    .select()
    .from(universes)
    .where(eq(universes.slug, slug))
    .limit(1);
  if (!universe) return null;
  const collectionsList = await db
    .select({
      id: collections.id,
      name: collections.name,
      posterPath: collections.posterPath,
      movieCount: count(sql`DISTINCT ${movieCollections.movieId}`),
    })
    .from(collections)
    .innerJoin(
      universeCollections,
      eq(collections.id, universeCollections.collectionId),
    )
    .leftJoin(movieCollections, eq(collections.id, movieCollections.collectionId))
    .where(eq(universeCollections.universeId, universe.id))
    .groupBy(collections.id)
    .orderBy(universeCollections.order);
  return { ...universe, collections: collectionsList };
}

export async function getEntityFollowers(entityType: string, entityId: string) {
  return db
    .select({ count: count() })
    .from(entityFollows)
    .where(
      and(
        eq(entityFollows.entityType, entityType as never),
        eq(entityFollows.entityId, entityId),
      ),
    )
    .then((r) => r[0]?.count ?? 0);
}

export async function isFollowing(
  userId: string,
  entityType: string,
  entityId: string,
) {
  const result = await db
    .select({ id: entityFollows.id })
    .from(entityFollows)
    .where(
      and(
        eq(entityFollows.userId, userId),
        eq(entityFollows.entityType, entityType as never),
        eq(entityFollows.entityId, entityId),
      ),
    )
    .limit(1);
  return result.length > 0;
}
