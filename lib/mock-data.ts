export interface ContinueWatchingData {
  progress: number;
  total: number;
  remaining: string;
  timestamp: number;
}

export function getContinueWatching(movieId: number): ContinueWatchingData | null {
  if (movieId === 0) return null;
  return {
    progress: 94,
    total: 140,
    remaining: "46m",
    timestamp: Date.now() - 3600000,
  };
}

export interface WatchPartyData {
  active: number;
  total: number;
  friends: { name: string; avatar: string }[];
}

export function getWatchPartyData(): WatchPartyData {
  return {
    active: 3,
    total: 12,
    friends: [
      { name: "Alex", avatar: "" },
      { name: "Jordan", avatar: "" },
      { name: "Sam", avatar: "" },
    ],
  };
}

export interface CommunityPost {
  id: string;
  user: { name: string; username: string; avatar: string };
  content: string;
  likes: number;
  comments: number;
  timestamp: string;
  type: "review" | "theory" | "discussion" | "screenshot";
}

export function getCommunityPosts(): CommunityPost[] {
  return [
    {
      id: "1",
      user: { name: "Alex Chen", username: "@alexchen", avatar: "" },
      content: "The cinematography in this film is absolutely breathtaking. Every frame is a painting. The way they used natural light...",
      likes: 142,
      comments: 23,
      timestamp: "2h ago",
      type: "review",
    },
    {
      id: "2",
      user: { name: "Sam Rivera", username: "@samriv", avatar: "" },
      content: "Theory: The ending was actually a dream sequence. Here's why I think so... 🧵",
      likes: 89,
      comments: 45,
      timestamp: "5h ago",
      type: "theory",
    },
    {
      id: "3",
      user: { name: "Maya Patel", username: "@mayap", avatar: "" },
      content: "Just rewatched this and noticed so many details I missed the first time. The foreshadowing in act 1 is incredible.",
      likes: 67,
      comments: 12,
      timestamp: "8h ago",
      type: "discussion",
    },
    {
      id: "4",
      user: { name: "Jamie Kim", username: "@jamiek", avatar: "" },
      content: "This scene gives me chills every time. The score, the lighting, the performance... perfection.",
      likes: 234,
      comments: 31,
      timestamp: "12h ago",
      type: "screenshot",
    },
  ];
}

export interface SidebarStats {
  watchlistCount: number;
  likeCount: number;
  discussionCount: number;
  trendingRank: number;
  communityScore: number;
}

export function getSidebarStats(): SidebarStats {
  return {
    watchlistCount: 2847,
    likeCount: 12453,
    discussionCount: 892,
    trendingRank: 3,
    communityScore: 8.7,
  };
}

export interface AiRecommendation {
  id: number;
  title: string;
  poster: string;
  rating: number;
  reason: string;
  year: string;
}

export function getAiRecommendations(): AiRecommendation[] {
  return [
    { id: 1, title: "The Martian", poster: "", rating: 8.0, reason: "Similar sci-fi themes", year: "2015" },
    { id: 2, title: "Gravity", poster: "", rating: 7.7, reason: "Space survival + stunning visuals", year: "2013" },
    { id: 3, title: "Blade Runner 2049", poster: "", rating: 8.0, reason: "Director's visual style", year: "2017" },
    { id: 4, title: "Arrival", poster: "", rating: 7.9, reason: "Thought-provoking sci-fi", year: "2016" },
    { id: 5, title: "Ad Astra", poster: "", rating: 6.5, reason: "Journey into the unknown", year: "2019" },
  ];
}
