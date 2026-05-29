import { ReviewCardWithTrailer } from "@/components/feed/ReviewCardWithTrailer";
import { TrailerPostCard } from "@/components/feed/TrailerPostCard";
import { ReelCard } from "@/components/feed/ReelCard";
import { DiscussionCard } from "@/components/feed/DiscussionCard";
import { BattleFeedCard } from "@/components/battles/BattleFeedCard";
import type { FeedItem } from "@/lib/types";

interface ContentUnitProps {
  item: FeedItem;
}

export function ContentUnit({ item }: ContentUnitProps) {
  switch (item.type) {
    case "review":
      return (
        <ReviewCardWithTrailer
          id={item.id}
          username={item.username}
          displayName={item.displayName}
          avatarUrl={item.avatarUrl}
          movieTitle={item.movieTitle}
          moviePosterUrl={item.moviePosterUrl}
          rating={item.rating}
          excerpt={item.excerpt}
          trailerKey={item.trailerKey}
          likes={item.likes}
          comments={item.comments}
          shares={item.shares}
          timestamp={item.timestamp}
        />
      );

    case "trailer":
      return (
        <TrailerPostCard
          id={item.id}
          username={item.username}
          displayName={item.displayName}
          avatarUrl={item.avatarUrl}
          movieTitle={item.movieTitle}
          moviePosterUrl={item.moviePosterUrl}
          trailerKey={item.trailerKey}
          trailerName={item.trailerName}
          caption={item.caption}
          likes={item.likes}
          comments={item.comments}
          shares={item.shares}
          timestamp={item.timestamp}
        />
      );

    case "reel":
      return (
        <ReelCard
          id={item.id}
          username={item.username}
          displayName={item.displayName}
          avatarUrl={item.avatarUrl}
          videoUrl={item.videoUrl}
          thumbnailUrl={item.thumbnailUrl}
          caption={item.caption}
          movieTitle={item.movieTitle}
          likes={item.likes}
          comments={item.comments}
          shares={item.shares}
          timestamp={item.timestamp}
        />
      );

    case "discussion":
      return (
        <DiscussionCard
          username={item.username}
          displayName={item.displayName}
          avatarUrl={item.avatarUrl}
          topic={item.topic}
          preview={item.preview}
          likes={item.likes}
          comments={item.comments}
          shares={item.shares}
          timestamp={item.timestamp}
        />
      );

    case "battle":
      return <BattleFeedCard item={item} />;

    default:
      return null;
  }
}
