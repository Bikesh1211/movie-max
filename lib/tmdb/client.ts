const IMG_BASE = "https://image.tmdb.org/t/p";

export const tmdbImage = {
  poster: (path: string | null, size: "w92" | "w154" | "w185" | "w342" | "w500" | "w780" | "original" = "w342") =>
    path ? `${IMG_BASE}/${size}${path}` : null,
  backdrop: (path: string | null, size: "w300" | "w780" | "w1280" | "original" = "w1280") =>
    path ? `${IMG_BASE}/${size}${path}` : null,
  profile: (path: string | null, size: "w45" | "w185" | "h632" | "original" = "w185") =>
    path ? `${IMG_BASE}/${size}${path}` : null,
  logo: (path: string | null, size: "w92" | "w154" | "w185" | "w300" | "w500" | "original" = "w92") =>
    path ? `${IMG_BASE}/${size}${path}` : null,
  still: (path: string | null, size: "w92" | "w185" | "w300" | "original" = "w300") =>
    path ? `${IMG_BASE}/${size}${path}` : null,
};
