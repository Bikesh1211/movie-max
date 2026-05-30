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

export interface FeedItemBattle {
  type: "battle";
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string | null;
  battleId: string;
  battleTitle: string;
  matchupCount: number;
  voteCount: number;
  likes: number;
  comments: number;
  shares: number;
  timestamp: string;
}

export interface BattleSummary {
  id: string;
  title: string;
  description: string | null;
  creatorId: string;
  creatorUsername: string;
  creatorDisplayName: string;
  creatorAvatarUrl: string | null;
  matchupCount: number;
  totalVotes: number;
  isExpired: boolean;
  createdAt: string;
  expiresAt: string | null;
}

export interface BattleDetail extends BattleSummary {
  matchups: BattleMatchupDetail[];
}

export interface BattleMatchupDetail {
  id: string;
  movieA: { id: number; title: string; posterPath: string | null };
  movieB: { id: number; title: string; posterPath: string | null };
  order: number;
  voteCountA: number;
  voteCountB: number;
  userVote: number | null;
}

export type FeedItem = FeedItemReview | FeedItemTrailer | FeedItemReel | FeedItemDiscussion | FeedItemBattle;

// ─── Movie Quote ───
export interface MovieQuote {
  id: string;
  movieId: number;
  quote: string;
  character: string | null;
  actor: string | null;
  movieTitle: string;
  moviePosterPath: string | null;
  movieReleaseDate: string | null;
  createdAt: string;
}
