"use client";

import { useEffect, useState } from "react";

import { FeedContainer } from "@/components/feed/FeedContainer";
import type { FeedTab } from "@/components/feed/FeedTabs";
import { ContentUnit } from "@/components/feed/ContentUnit";
import { EmptyState } from "@/components/ui/EmptyState";
import type { FeedItem } from "@/lib/types";
import { Compass, Users } from "lucide-react";

function formatTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

interface ReviewResponse {
  id: string;
  content: string;
  rating: number;
  likes: number;
  createdAt: string;
  user: { username: string; displayName: string; avatarUrl: string | null } | null;
  movie: {
    id: number;
    title: string;
    posterPath: string | null;
    trailerKey: string | null;
    trailerName: string | null;
  } | null;
}

interface PostResponse {
  id: string;
  type: "reel" | "discussion" | "trailer";
  videoUrl: string | null;
  thumbnailUrl: string | null;
  title: string | null;
  trailerKey: string | null;
  trailerName: string | null;
  trailerSite: string | null;
  caption: string | null;
  movieId: number | null;
  likes: number;
  createdAt: string;
  user: { username: string; displayName: string; avatarUrl: string | null } | null;
}

function postToFeedItem(post: PostResponse): FeedItem {
  const base = {
    id: post.id,
    username: post.user?.username || "user",
    displayName: post.user?.displayName || "User",
    avatarUrl: post.user?.avatarUrl || null,
    likes: post.likes || 0,
    comments: 0,
    shares: 0,
    timestamp: formatTimeAgo(post.createdAt),
  };

  if (post.type === "trailer") {
    return {
      ...base,
      type: "trailer",
      movieTitle: null,
      moviePosterUrl: null,
      trailerKey: post.trailerKey || "",
      trailerName: post.trailerName,
      caption: post.caption,
    } as FeedItem;
  }

  if (post.type === "reel") {
    return {
      ...base,
      type: "reel",
      videoUrl: post.videoUrl || "",
      thumbnailUrl: post.thumbnailUrl,
      caption: post.caption,
      movieTitle: null,
      moviePosterUrl: null,
    } as FeedItem;
  }

  return {
    ...base,
    type: "discussion",
    topic: post.title || "Discussion",
    preview: post.caption || "",
  } as FeedItem;
}

function reviewToFeedItem(review: ReviewResponse): FeedItem {
  return {
    type: "review",
    id: review.id,
    username: review.user?.username || "user",
    displayName: review.user?.displayName || "User",
    avatarUrl: review.user?.avatarUrl || null,
    movieTitle: review.movie?.title || "Movie",
    moviePosterUrl: review.movie?.posterPath
      ? `https://image.tmdb.org/t/p/w92${review.movie.posterPath}`
      : null,
    rating: review.rating,
    excerpt: review.content,
    trailerKey: review.movie?.trailerKey || null,
    trailerName: review.movie?.trailerName || null,
    likes: review.likes || 0,
    comments: 0,
    shares: 0,
    timestamp: formatTimeAgo(review.createdAt),
  } as FeedItem;
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<FeedTab>("for-you");
  const [items, setItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/reviews?limit=20"),
      fetch("/api/posts?limit=20"),
    ])
      .then(([reviewsRes, postsRes]) => Promise.all([reviewsRes.json(), postsRes.json()]))
      .then(([reviewsJson, postsJson]) => {
        const reviews: ReviewResponse[] = reviewsJson.data || [];
        const posts: PostResponse[] = postsJson.data || [];

        const feedItems: FeedItem[] = [
          ...reviews.map(reviewToFeedItem),
          ...posts.map(postToFeedItem),
        ];

        feedItems.sort(() => Math.random() - 0.5);

        setItems(feedItems);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const showEmpty = !loading && activeTab === "following" && items.length === 0;

  return (
    <FeedContainer
      activeTab={activeTab}
      onTabChange={setActiveTab}
      isLoading={loading}
    >
      {loading ? (
        <div style={{ padding: 24, textAlign: "center", color: "var(--mantine-color-dimmed)" }}>
          Loading feed...
        </div>
      ) : showEmpty ? (
        <EmptyState
          icon={Users}
          title="Your feed is empty"
          message="Follow some movie lovers to see their content here, or switch to 'For You' to discover trending content."
          actionLabel="Explore Trending"
          actionHref="/explore"
        />
      ) : items.length > 0 ? (
        items.map((item) => (
          <ContentUnit key={`${item.type}-${item.id}`} item={item} />
        ))
      ) : (
        <EmptyState
          icon={Compass}
          title="No content yet"
          message="Be the first to write a review!"
          actionLabel="Browse Movies"
          actionHref="/movies"
        />
      )}
    </FeedContainer>
  );
}
