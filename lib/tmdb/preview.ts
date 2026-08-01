import "server-only";
import { tmdbFetch } from "@/lib/tmdb/fetch";

/**
 * The handful of facts a hover preview needs, and nothing else.
 *
 * The detail endpoints fan out to seven TMDB calls and write to the
 * database; a card that a pointer merely paused over must not cost that.
 * This is one call, cached hard, shaped for the card.
 */
export interface TitlePreview {
  id: number;
  trailerKey: string | null;
  certification: string | null;
  /** "2h 14m" for a film, "4 Seasons" for a series. */
  lengthLabel: string | null;
  genres: string[];
}

interface TMDBVideo {
  key: string;
  site: string;
  type: string;
  official?: boolean;
  size?: number;
}

interface ReleaseDates {
  results?: {
    iso_3166_1: string;
    release_dates: { type: number; certification: string }[];
  }[];
}

interface ContentRatings {
  results?: { iso_3166_1: string; rating: string }[];
}

interface TitleResponse {
  id: number;
  runtime?: number | null;
  number_of_seasons?: number | null;
  genres?: { id: number; name: string }[];
  videos?: { results: TMDBVideo[] };
  release_dates?: ReleaseDates;
  content_ratings?: ContentRatings;
}

/** Trailers first, then teasers; official cuts beat fan uploads. */
function pickTrailer(videos: TMDBVideo[] | undefined): string | null {
  if (!videos?.length) return null;
  const youtube = videos.filter((video) => video.site === "YouTube");
  const rank = (video: TMDBVideo) =>
    (video.type === "Trailer" ? 0 : video.type === "Teaser" ? 1 : 2) +
    (video.official ? 0 : 0.5);
  const best = youtube
    .filter((video) => video.type === "Trailer" || video.type === "Teaser")
    .sort((a, b) => rank(a) - rank(b))[0];
  return best?.key ?? null;
}

function movieCertification(releaseDates: ReleaseDates | undefined): string | null {
  const us = releaseDates?.results?.find((entry) => entry.iso_3166_1 === "US");
  const rated = us?.release_dates.find((entry) => entry.certification);
  return rated?.certification || null;
}

function tvCertification(ratings: ContentRatings | undefined): string | null {
  const us = ratings?.results?.find((entry) => entry.iso_3166_1 === "US");
  return us?.rating || null;
}

function runtimeLabel(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest}m`;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

function lengthLabelFor(kind: "movie" | "tv", data: TitleResponse): string | null {
  if (kind === "movie") {
    return data.runtime ? runtimeLabel(data.runtime) : null;
  }
  const seasons = data.number_of_seasons;
  if (!seasons) return null;
  return seasons === 1 ? "1 Season" : `${seasons} Seasons`;
}

export async function fetchTitlePreview(
  kind: "movie" | "tv",
  id: number,
): Promise<TitlePreview | null> {
  const append =
    kind === "movie" ? "videos,release_dates" : "videos,content_ratings";

  const response = await tmdbFetch(
    `${kind}/${id}`,
    { language: "en-US", append_to_response: append },
    { revalidate: 86_400 },
  );
  if (!response.ok) return null;

  const data: TitleResponse = await response.json();

  return {
    id: data.id,
    trailerKey: pickTrailer(data.videos?.results),
    certification:
      kind === "movie"
        ? movieCertification(data.release_dates)
        : tvCertification(data.content_ratings),
    lengthLabel: lengthLabelFor(kind, data),
    genres: (data.genres ?? []).map((genre) => genre.name).slice(0, 3),
  };
}
