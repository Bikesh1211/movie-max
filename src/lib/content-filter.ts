const RATING_ORDER: Record<string, number> = {
  G: 0,
  PG: 1,
  "PG-13": 2,
  R: 3,
  "NC-17": 4,
  X: 4,
};

export const RATING_LEVELS = [
  { value: "G", label: "G", description: "General audiences" },
  { value: "PG", label: "PG", description: "Parental guidance suggested" },
  { value: "PG-13", label: "PG-13", description: "Parents strongly cautioned" },
  { value: "R", label: "R", description: "Restricted" },
  { value: "NC-17", label: "NC-17", description: "Adults only" },
] as const;

export const DEFAULT_MAX_RATING = "PG-13";

function ratingLevel(rating: string | null | undefined): number {
  if (!rating) return 999;
  return RATING_ORDER[rating] ?? 999;
}

export function shouldShowMovie(
  movieCertification: string | null | undefined,
  maxRating: string | undefined | null,
): boolean {
  const max = maxRating ?? DEFAULT_MAX_RATING;
  return ratingLevel(movieCertification) <= ratingLevel(max);
}
