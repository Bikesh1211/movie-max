"use client";

import { useEffect, useState } from "react";

import { FeedContainer } from "@/components/feed/FeedContainer";
import type { FeedTab } from "@/components/feed/FeedTabs";
import { ReviewCardCompact } from "@/components/feed/ReviewCardCompact";
import { EmptyState } from "@/components/ui/EmptyState";
import { Compass, Users } from "lucide-react";

function formatTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

interface ReviewItem {
  id: number;
  user: { username: string; displayName: string } | null;
  movie: { title: string } | null;
  rating: number;
  content: string;
  likes: number;
  createdAt: string;
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<FeedTab>("for-you");
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/reviews?limit=20")
      .then((r) => r.json())
      .then((json) => { setReviews(json.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const feedItems = reviews.map((r) => ({
    type: "review" as const,
    id: r.id,
    username: r.user?.username || "user",
    displayName: r.user?.displayName || "User",
    movieTitle: r.movie?.title || "Movie",
    rating: r.rating,
    excerpt: r.content,
    likes: r.likes || 0,
    comments: 0,
    shares: 0,
    timestamp: formatTimeAgo(r.createdAt),
  }));

  const showEmpty = !loading && activeTab === "following" && feedItems.length === 0;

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
      ) : feedItems.length > 0 ? (
        feedItems.map((item) => (
          <ReviewCardCompact
            key={item.id}
            username={item.username}
            displayName={item.displayName}
            movieTitle={item.movieTitle}
            rating={item.rating}
            excerpt={item.excerpt}
            likes={item.likes}
            comments={item.comments}
            shares={item.shares}
            timestamp={item.timestamp}
          />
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
