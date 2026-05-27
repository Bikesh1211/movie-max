"use client";

import { useState } from "react";

import { FeedContainer } from "@/components/feed/FeedContainer";
import type { FeedTab } from "@/components/feed/FeedTabs";
import { ReviewCardCompact } from "@/components/feed/ReviewCardCompact";
import { ReelPreviewCard } from "@/components/feed/ReelPreviewCard";
import { DiscussionCard } from "@/components/feed/DiscussionCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Compass, Users } from "lucide-react";

const MOCK_FOLLOWING_FEED = [
  {
    type: "review" as const,
    id: "1",
    username: "cinephile42",
    displayName: "Alex Chen",
    movieTitle: "Inception",
    rating: 5,
    excerpt:
      "Still holds up after all these years. The dream sequences are visually stunning and the emotional core hits harder on rewatch...",
    likes: 124,
    comments: 18,
    shares: 7,
    timestamp: "2h ago",
  },
  {
    type: "reel" as const,
    id: "2",
    username: "film_edits",
    displayName: "Film Edits",
    thumbnailUrl: "https://picsum.photos/seed/reel1/640/360",
    movieTitle: "Dune: Part Two",
    likes: 892,
    comments: 45,
    shares: 123,
    timestamp: "4h ago",
    duration: "0:32",
  },
  {
    type: "discussion" as const,
    id: "3",
    username: "movie_takes",
    displayName: "Movie Takes",
    topic: "Hot take: Interstellar is overrated",
    preview:
      "I know this might be unpopular, but let me explain why I think Interstellar doesn't deserve its spot in the top 10...",
    likes: 67,
    comments: 89,
    shares: 12,
    timestamp: "6h ago",
  },
  {
    type: "review" as const,
    id: "4",
    username: "sarah_watches",
    displayName: "Sarah Kim",
    movieTitle: "Everything Everywhere All At Once",
    rating: 4,
    excerpt:
      "A wild, beautiful mess in the best possible way. Michelle Yeoh delivers a career-defining performance...",
    likes: 56,
    comments: 8,
    shares: 3,
    timestamp: "8h ago",
  },
];

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<FeedTab>("for-you");
  const [isLoading, _setIsLoading] = useState(false);

  const showEmpty = !isLoading && activeTab === "following" && MOCK_FOLLOWING_FEED.length === 0;

  const feedItems = activeTab === "following" ? MOCK_FOLLOWING_FEED : MOCK_FOLLOWING_FEED;

  return (
    <FeedContainer
      activeTab={activeTab}
      onTabChange={setActiveTab}
      isLoading={isLoading}
    >
      {showEmpty ? (
        <EmptyState
          icon={Users}
          title="Your feed is empty"
          message="Follow some movie lovers to see their content here, or switch to 'For You' to discover trending content."
          actionLabel="Explore Trending"
          actionHref="/explore"
        />
      ) : (
        feedItems.map((item) => {
          if (item.type === "review") {
            return (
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
            );
          }

          if (item.type === "reel") {
            return (
              <ReelPreviewCard
                key={item.id}
                username={item.username}
                displayName={item.displayName}
                thumbnailUrl={item.thumbnailUrl}
                movieTitle={item.movieTitle}
                likes={item.likes}
                comments={item.comments}
                shares={item.shares}
                timestamp={item.timestamp}
                duration={item.duration}
              />
            );
          }

          if (item.type === "discussion") {
            return (
              <DiscussionCard
                key={item.id}
                username={item.username}
                displayName={item.displayName}
                topic={item.topic}
                preview={item.preview}
                likes={item.likes}
                comments={item.comments}
                shares={item.shares}
                timestamp={item.timestamp}
              />
            );
          }

          return null;
        })
      )}
    </FeedContainer>
  );
}
