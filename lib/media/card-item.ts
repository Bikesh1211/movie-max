import type {
  TMDBMovieListItem,
  TMDBSearchPersonResult,
  TMDBTVListItem,
} from "@/lib/tmdb/types";

export type MediaKind = "movie" | "tv" | "person";

/**
 * The single shape every card in the app renders from.
 *
 * TMDB returns a different field name for the same concept on every
 * endpoint (`title`/`name`, `release_date`/`first_air_date`,
 * `poster_path`/`profile_path`). Normalising once at the edge keeps
 * that branching out of every component.
 */
export interface MediaCardItem {
  id: number;
  kind: MediaKind;
  title: string;
  href: string;
  posterPath: string | null;
  backdropPath: string | null;
  year: string | null;
  rating: number | null;
  overview: string | null;
  subtitle: string | null;
  genreIds: number[];
  revenue?: number;
  budget?: number;
}

function yearOf(date: string | null | undefined): string | null {
  return date ? date.slice(0, 4) : null;
}

export function movieToCardItem(movie: TMDBMovieListItem): MediaCardItem {
  return {
    id: movie.id,
    kind: "movie",
    title: movie.title,
    href: `/movies/${movie.id}`,
    posterPath: movie.poster_path,
    backdropPath: movie.backdrop_path,
    year: yearOf(movie.release_date),
    rating: movie.vote_average || null,
    overview: movie.overview || null,
    subtitle: null,
    genreIds: movie.genre_ids ?? [],
    revenue: movie.revenue,
    budget: movie.budget,
  };
}

export function tvToCardItem(show: TMDBTVListItem): MediaCardItem {
  return {
    id: show.id,
    kind: "tv",
    title: show.name,
    href: `/tv/${show.id}`,
    posterPath: show.poster_path,
    backdropPath: show.backdrop_path,
    year: yearOf(show.first_air_date),
    rating: show.vote_average || null,
    overview: show.overview || null,
    subtitle: null,
    genreIds: show.genre_ids ?? [],
  };
}

export function personToCardItem(person: TMDBSearchPersonResult): MediaCardItem {
  const knownFor = person.known_for
    ?.map((work) => ("title" in work ? work.title : work.name))
    .filter(Boolean)
    .slice(0, 2)
    .join(" · ");

  return {
    id: person.id,
    kind: "person",
    title: person.name,
    href: `/person/${person.id}`,
    posterPath: person.profile_path,
    backdropPath: null,
    year: null,
    rating: null,
    overview: null,
    subtitle: knownFor || person.known_for_department || null,
    genreIds: [],
  };
}

export function toCardItems(
  items: TMDBMovieListItem[] | TMDBTVListItem[] | TMDBSearchPersonResult[] | undefined,
  kind: MediaKind,
): MediaCardItem[] {
  if (!items?.length) return [];
  if (kind === "movie") return (items as TMDBMovieListItem[]).map(movieToCardItem);
  if (kind === "tv") return (items as TMDBTVListItem[]).map(tvToCardItem);
  return (items as TMDBSearchPersonResult[]).map(personToCardItem);
}
