export interface FeedItemReview {
  type: "review";
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string | null;
  movieTitle: string;
  moviePosterUrl?: string | null;
  rating: number;
  excerpt: string;
  trailerKey?: string | null;
  trailerName?: string | null;
  likes: number;
  comments: number;
  shares: number;
  timestamp: string;
}

export interface FeedItemTrailer {
  type: "trailer";
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string | null;
  movieTitle?: string | null;
  moviePosterUrl?: string | null;
  trailerKey: string;
  trailerName?: string | null;
  caption?: string | null;
  likes: number;
  comments: number;
  shares: number;
  timestamp: string;
}

export interface FeedItemReel {
  type: "reel";
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string | null;
  videoUrl: string;
  thumbnailUrl?: string | null;
  caption?: string | null;
  movieTitle?: string | null;
  likes: number;
  comments: number;
  shares: number;
  timestamp: string;
}

export interface FeedItemDiscussion {
  type: "discussion";
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string | null;
  topic: string;
  preview: string;
  likes: number;
  comments: number;
  shares: number;
  timestamp: string;
}

export type FeedItem = FeedItemReview | FeedItemTrailer | FeedItemReel | FeedItemDiscussion;
