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
  genres: { id: number; name: string }[];
  credits: TMDBCredits;
  videos: TMDBVideo[];
  watchProviders: TMDBWatchProviders;
  adult: boolean;
  original_language: string;
  status: string;
}

export interface TMDBCastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

export interface TMDBCredits {
  cast: TMDBCastMember[];
  crew: { id: number; name: string; job: string }[];
}

export interface TMDBVideo {
  key: string;
  name: string;
  site: string;
  type: string;
}

export interface TMDBWatchProviders {
  results: Record<string, { flatrate?: { provider_name: string; logo_path: string }[] }>;
}
