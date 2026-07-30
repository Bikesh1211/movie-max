export interface TMDBMovieListItem {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  overview: string;
  genre_ids: number[];
  adult: boolean;
  /** Only present on discover endpoints. */
  revenue?: number;
  /** Only present on discover endpoints. */
  budget?: number;
}

export interface TMDBGenre {
  id: number;
  name: string;
}

export interface TMDBProductionCompany {
  id: number;
  name: string;
  logo_path: string | null;
  origin_country: string;
}

export interface TMDBCollection {
  id: number;
  name: string;
  poster_path: string | null;
  backdrop_path: string | null;
}

export interface TMDBMovie {
  id: number;
  title: string;
  overview: string;
  tagline: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  runtime: number;
  vote_average: number;
  vote_count: number;
  genres: TMDBGenre[];
  credits: TMDBCredits;
  videos: TMDBVideo[];
  watchProviders: TMDBWatchProviders;
  adult: boolean;
  original_language: string;
  status: string;
  budget: number;
  revenue: number;
  homepage: string | null;
  production_companies: TMDBProductionCompany[];
  production_countries: { iso_3166_1: string; name: string }[];
  spoken_languages: { iso_639_1: string; name: string; english_name: string }[];
  belongs_to_collection: TMDBCollection | null;
  popularity: number;
  imdb_id: string | null;
  original_title: string;
}

export interface TMDBCastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

export interface TMDBCredits {
  cast: TMDBCastMember[];
  crew: { id: number; name: string; job: string; profile_path: string | null }[];
}

export interface TMDBVideo {
  key: string;
  name: string;
  site: string;
  type: string;
}

export interface TMDBWatchProvider {
  provider_name: string;
  logo_path: string;
  provider_id: number;
}

export interface TMDBWatchProviders {
  results: Record<string, {
    flatrate?: TMDBWatchProvider[];
    rent?: TMDBWatchProvider[];
    buy?: TMDBWatchProvider[];
  }>;
}

export interface TMDBReleaseDateEntry {
  certification: string;
  descriptors: string[];
  iso_639_1: string;
  note: string;
  release_date: string;
  type: number;
}

export interface TMDBReleaseDatesResult {
  iso_3166_1: string;
  release_dates: TMDBReleaseDateEntry[];
}

export interface TMDBReleaseDatesResponse {
  results: TMDBReleaseDatesResult[];
}

export interface TMDBKeyword {
  id: number;
  name: string;
}

export interface TMDBKeywordsResponse {
  keywords: TMDBKeyword[];
}

export interface TMDBExternalIds {
  imdb_id: string | null;
  wikidata_id: string | null;
  facebook_id: string | null;
  instagram_id: string | null;
  twitter_id: string | null;
}

export interface TMDBCollectionDetail {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  parts: TMDBMovieListItem[];
}

// ─── Person Types ───

export interface TMDBPerson {
  id: number;
  name: string;
  biography: string;
  profile_path: string | null;
  birthday: string | null;
  deathday: string | null;
  place_of_birth: string | null;
  known_for_department: string;
  also_known_as: string[];
  gender: number;
  popularity: number;
  adult: boolean;
  imdb_id: string | null;
  homepage: string | null;
}

export interface TMDBPersonCombinedCredit {
  id: number;
  title?: string;
  name?: string;
  media_type: "movie" | "tv";
  character?: string;
  job?: string;
  department: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  genre_ids: number[];
  overview: string;
  credit_id: string;
  episode_count?: number;
}

export interface TMDBPersonCreditsResponse {
  cast: TMDBPersonCombinedCredit[];
  crew: TMDBPersonCombinedCredit[];
}

export interface TMDBPersonImage {
  file_path: string;
  width: number;
  height: number;
  aspect_ratio: number;
  vote_average: number;
  vote_count: number;
}

export interface TMDBPersonImagesResponse {
  profiles: TMDBPersonImage[];
}

// ─── Media Types ───

export interface TMDBMovieImage {
  file_path: string;
  width: number;
  height: number;
  aspect_ratio: number;
  vote_average: number;
  vote_count: number;
  iso_639_1: string | null;
}

export interface TMDBMovieImagesResponse {
  backdrops: TMDBMovieImage[];
  posters: TMDBMovieImage[];
  logos: TMDBMovieImage[];
}

export interface PersonCollaborator {
  personId: number;
  name: string;
  profile_path: string | null;
  roles: string[];
  count: number;
}

export interface PersonCollaborations {
  coActors: PersonCollaborator[];
  frequentDirectors: PersonCollaborator[];
}

// ─── TV Show Types ───

export interface TMDBCreatedBy {
  id: number;
  credit_id: string;
  name: string;
  gender: number;
  profile_path: string | null;
}

export interface TMDBTVNetwork {
  id: number;
  name: string;
  logo_path: string | null;
  origin_country: string;
}

export interface TMDBTVSeason {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  air_date: string | null;
  episode_count: number;
  season_number: number;
  vote_average: number;
}

export interface TMDBTVEpisode {
  id: number;
  name: string;
  overview: string;
  still_path: string | null;
  air_date: string | null;
  episode_number: number;
  season_number: number;
  vote_average: number;
  vote_count: number;
  runtime: number | null;
}

export interface TMDBTVSeasonDetail {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  air_date: string | null;
  season_number: number;
  episodes: TMDBTVEpisode[];
}

export interface TMDBTVShow {
  id: number;
  name: string;
  overview: string;
  tagline: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  last_air_date: string | null;
  status: string;
  type: string;
  vote_average: number;
  vote_count: number;
  genres: TMDBGenre[];
  created_by: TMDBCreatedBy[];
  networks: TMDBTVNetwork[];
  production_companies: TMDBProductionCompany[];
  number_of_seasons: number;
  number_of_episodes: number;
  seasons: TMDBTVSeason[];
  episode_run_time: number[];
  origin_country: string[];
  original_language: string;
  original_name: string;
  homepage: string | null;
  in_production: boolean;
  languages: string[];
  last_episode_to_air: TMDBTVEpisode | null;
  next_episode_to_air: TMDBTVEpisode | null;
  credits: TMDBCredits;
  videos: TMDBVideo[];
  watchProviders: TMDBWatchProviders;
  external_ids: TMDBExternalIds;
  keywords: { results: TMDBKeyword[] };
}

// ─── Search Types ───

export interface TMDBTVListItem {
  id: number;
  name: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  overview: string;
  genre_ids: number[];
  origin_country: string[];
}

export interface TMDBSearchPersonResult {
  id: number;
  name: string;
  profile_path: string | null;
  known_for_department: string;
  popularity: number;
  adult: boolean;
  known_for: (
    | (TMDBMovieListItem & { media_type: "movie" })
    | (TMDBTVListItem & { media_type: "tv" })
  )[];
}

export type TMDBMultiSearchResult =
  | (TMDBMovieListItem & { media_type: "movie" })
  | (TMDBTVListItem & { media_type: "tv" })
  | (TMDBSearchPersonResult & { media_type: "person" });
