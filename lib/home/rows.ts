import type { CatalogQuery } from "@/lib/queries/catalog";
import type { PosterCardShape } from "@/components/ui/PosterCard";

export interface HomeRow {
  id: string;
  title: string;
  description?: string;
  query: CatalogQuery;
  href?: string;
  shape?: PosterCardShape;
  /** People rows keep portrait cards; everything else expands on hover. */
  variant?: "title" | "poster";
}

/** TMDB production company ids used by the studio rails. */
const STUDIO = {
  a24: "41077",
  marvel: "420",
  pixar: "3",
  ghibli: "10342",
} as const;

function daysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().slice(0, 10);
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * The home page as data.
 *
 * Order is the editorial decision: the broadest, most-likely-to-convert
 * rows sit above the genre and studio deep cuts. Adding a row is a
 * config change, not a component.
 */
export const HOME_ROWS: HomeRow[] = [
  {
    id: "trending",
    title: "Trending Now",
    query: { kind: "movie", category: "trending" },
    href: "/movies?category=trending",
  },
  {
    id: "new-releases",
    title: "New Releases",
    description: "In cinemas and freshly added",
    query: { kind: "movie", category: "now_playing" },
    href: "/movies?category=now_playing",
  },
  {
    id: "trending-tv",
    title: "Trending TV Shows",
    query: { kind: "tv", category: "trending" },
    href: "/tv?category=trending",
  },
  {
    id: "popular-movies",
    title: "Popular Movies",
    query: { kind: "movie", category: "popular" },
    href: "/movies?category=popular",
  },
  {
    id: "popular-tv",
    title: "Popular TV Shows",
    query: { kind: "tv", category: "popular" },
    href: "/tv?category=popular",
  },
  {
    id: "top-rated",
    title: "Top Rated",
    description: "The highest-scoring films of all time",
    query: { kind: "movie", category: "top_rated" },
    href: "/movies?category=top_rated",
  },
  {
    id: "on-the-air",
    title: "On The Air",
    description: "Series airing new episodes now",
    query: { kind: "tv", category: "on_the_air" },
    href: "/tv?category=on_the_air",
  },
  {
    id: "action",
    title: "Action & Adrenaline",
    query: { kind: "movie", genre: 28 },
    href: "/genres/28",
  },
  {
    id: "comedy",
    title: "Comedy",
    query: { kind: "movie", genre: 35 },
    href: "/genres/35",
  },
  {
    id: "drama",
    title: "Drama",
    query: { kind: "movie", genre: 18 },
    href: "/genres/18",
  },
  {
    id: "horror",
    title: "Horror",
    query: { kind: "movie", genre: 27 },
    href: "/genres/27",
  },
  {
    id: "sci-fi",
    title: "Sci-Fi & Fantasy",
    query: { kind: "movie", genre: 878 },
    href: "/genres/878",
  },
  {
    id: "animation",
    title: "Animation",
    query: { kind: "movie", genre: 16 },
    href: "/genres/16",
  },
  {
    id: "anime",
    title: "Anime",
    description: "Japanese animation, subtitled and dubbed",
    query: { kind: "tv", genre: 16, language: "ja" },
    href: "/tv?genre=16&language=ja",
  },
  {
    id: "documentaries",
    title: "Documentaries",
    query: { kind: "movie", genre: 99, minVotes: 100 },
    href: "/genres/99",
  },
  {
    id: "award-winners",
    title: "Award Winners",
    description: "Critically acclaimed and widely honoured",
    query: {
      kind: "movie",
      sortBy: "vote_average.desc",
      minVotes: 3000,
      minRating: 7.5,
    },
  },
  {
    id: "recently-added",
    title: "Recently Added",
    query: {
      kind: "movie",
      sortBy: "primary_release_date.desc",
      releasedAfter: daysAgo(120),
      releasedBefore: today(),
      minVotes: 40,
    },
  },
  {
    id: "coming-soon",
    title: "Coming Soon",
    description: "Out in the months ahead",
    query: { kind: "movie", category: "upcoming" },
    href: "/upcoming",
  },
  {
    id: "popular-actors",
    title: "Popular Actors",
    query: { kind: "person", category: "popular" },
    variant: "poster",
  },
  {
    id: "studio-a24",
    title: "The A24 Collection",
    query: { kind: "movie", companies: STUDIO.a24, sortBy: "popularity.desc", minVotes: 50 },
  },
  {
    id: "studio-marvel",
    title: "Marvel Studios",
    query: { kind: "movie", companies: STUDIO.marvel, sortBy: "popularity.desc" },
  },
  {
    id: "studio-animation",
    title: "Pixar & Studio Ghibli",
    query: {
      kind: "movie",
      companies: `${STUDIO.pixar}|${STUDIO.ghibli}`,
      sortBy: "popularity.desc",
    },
  },
  {
    id: "editors-picks",
    title: "Editor's Picks",
    description: "Hand-weighted for quality over noise",
    query: {
      kind: "movie",
      sortBy: "vote_average.desc",
      minVotes: 1200,
      minRating: 7.2,
      releasedAfter: "2015-01-01",
    },
  },
];

/** Feeds the ranked row on the home page. */
export const TOP_10_QUERY: CatalogQuery = {
  kind: "movie",
  category: "trending",
};
