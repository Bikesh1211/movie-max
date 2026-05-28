"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  ActionIcon,
  Avatar,
  Box,
  Text,
  Image,
  Card,
  Stack,
  Group,
  Loader,
} from "@mantine/core";
import {
  Heart,
  MessageCircle,
  Share2,
  Clock,
} from "lucide-react";

import { FeedContainer } from "@/components/feed/FeedContainer";
import type { FeedTab } from "@/components/feed/FeedTabs";
import { VideoPlayer } from "@/components/shared/VideoPlayer";
import { CommentsSheet } from "@/components/shared/CommentsSheet";

interface FeedItemData {
  id: string;
  type: "review" | "reel" | "discussion" | "trailer" | "recommended";
  content: string | null;
  rating: number | null;
  likes: number;
  createdAt: Date;
  videoUrl: string | null;
  thumbnailUrl: string | null;
  title: string | null;
  trailerKey: string | null;
  trailerName: string | null;
  caption: string | null;
  movieId: number | null;
  movieTitle: string | null;
  moviePoster: string | null;
  movieBackdrop: string | null;
  username: string;
  displayName: string;
  avatarUrl: string | null;
}

function formatTimeAgo(date: Date): string {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function formatCount(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return count.toString();
}

export function ReelsFeed() {
  const [activeTab, setActiveTab] = useState<FeedTab>("for-you");
  const [items, setItems] = useState<FeedItemData[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [commentTarget, setCommentTarget] = useState<{ type: "review" | "post"; id: string } | null>(null);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const fetchingRef = useRef(false);

  const fetchFeed = useCallback(async (reset = false) => {
    if (fetchingRef.current) return;
    fetchingRef.current = true;

    const params = new URLSearchParams({
      limit: "10",
      offset: reset ? "0" : String(offsetRef.current),
    });

    try {
      const res = await fetch(`/api/feed?${params}`);
      const json = await res.json();
      const data: FeedItemData[] = json.data || [];

      if (reset) {
        setItems(data);
        offsetRef.current = data.length;
      } else {
        setItems((prev) => [...prev, ...data]);
        offsetRef.current += data.length;
      }
      setHasMore(json.hasMore ?? false);
    } catch {
      // fail silently
    } finally {
      setLoading(false);
      setLoadingMore(false);
      fetchingRef.current = false;
    }
  }, []);

  useEffect(() => {
    fetchFeed(true);
  }, [fetchFeed]);

  // Infinite scroll via IntersectionObserver
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || loadingMore) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasMore && !fetchingRef.current) {
          setLoadingMore(true);
          fetchFeed();
        }
      },
      { rootMargin: "400px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, fetchFeed]);

  const handleShare = useCallback((item: FeedItemData) => {
    const url = `${window.location.origin}/feed/${item.id}`;
    if (navigator.share) {
      navigator.share({ title: `${item.displayName} on CineSphere`, text: item.caption || item.content || "", url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url).catch(() => {});
    }
  }, []);

  return (
    <>
      <FeedContainer activeTab={activeTab} onTabChange={setActiveTab} isLoading={loading}>
        {items.map((item) => (
          <Card key={`${item.type}-${item.id}`} padding="md" radius="lg" withBorder style={{ animation: "fadeIn 0.3s ease" }}>
            <Stack gap="sm">
              {/* User row */}
              <Group justify="space-between" align="flex-start" wrap="nowrap">
                <Group gap="sm" wrap="nowrap">
                  <Avatar src={item.avatarUrl} size="md" radius="xl" />
                  <Box>
                    <Text size="sm" fw={600}>{item.displayName}</Text>
                    <Text size="xs" c="dimmed">@{item.username}</Text>
                  </Box>
                </Group>
                <Text size="xs" c="dimmed" style={{ display: "flex", alignItems: "center", gap: 4, whiteSpace: "nowrap" }}>
                  <Clock size={12} />
                  {formatTimeAgo(item.createdAt)}
                </Text>
              </Group>

              {/* Video player (trailer or reel) */}
              {item.trailerKey && (
                <VideoPlayer
                  type="youtube"
                  videoKey={item.trailerKey}
                  aspectRatio="16 / 9"
                  playMode={item.type === "review" ? "click" : "auto"}
                />
              )}
              {!item.trailerKey && item.videoUrl && (
                <VideoPlayer
                  type="html5"
                  src={item.videoUrl}
                  poster={item.thumbnailUrl ?? undefined}
                  aspectRatio="9 / 16"
                />
              )}

              {/* Movie info + content */}
              {item.movieTitle && (
                <Group gap="xs" wrap="nowrap">
                  {item.moviePoster && (
                    <Image
                      src={`https://image.tmdb.org/t/p/w92${item.moviePoster}`}
                      alt={item.movieTitle}
                      w={32}
                      h={48}
                      radius={4}
                      fit="cover"
                    />
                  )}
                  <Box>
                    <Text fw={600} size="sm" lineClamp={1}>{item.movieTitle}</Text>
                    {item.rating && (
                      <Text size="sm" c="yellow">{"★".repeat(item.rating)}{"☆".repeat(5 - item.rating)}</Text>
                    )}
                  </Box>
                </Group>
              )}

              {/* Caption / content / discussion title */}
              {item.title && <Text fw={700} size="md">{item.title}</Text>}
              {item.caption && <Text size="sm" c="dimmed" lineClamp={3}>{item.caption}</Text>}
              {!item.caption && item.content && <Text size="sm" c="dimmed" lineClamp={3}>{item.content}</Text>}

              {/* Action bar */}
              <Group gap="lg" justify="space-between" wrap="nowrap">
                <Group gap="xs">
                  <ActionIcon variant="subtle" color="gray" size="lg">
                    <Heart size={20} />
                  </ActionIcon>
                  <Text size="sm" c="dimmed">{formatCount(item.likes)}</Text>
                </Group>
                <Group gap="xs">
                  <ActionIcon variant="subtle" color="gray" size="lg" onClick={() => {
                    const t = item.type === "review" ? "review" : "post";
                    setCommentTarget({ type: t, id: item.id });
                  }}>
                    <MessageCircle size={20} />
                  </ActionIcon>
                  <Text size="sm" c="dimmed">0</Text>
                </Group>
                <Group gap="xs">
                  <ActionIcon variant="subtle" color="gray" size="lg" onClick={() => handleShare(item)}>
                    <Share2 size={20} />
                  </ActionIcon>
                </Group>
              </Group>
            </Stack>
          </Card>
        ))}

        {/* Infinite scroll sentinel */}
        <div ref={sentinelRef} style={{ height: 1 }} />

        {loadingMore && (
          <Box style={{ display: "flex", justifyContent: "center", padding: 24 }}>
            <Loader size="sm" color="violet" />
          </Box>
        )}
      </FeedContainer>

      {commentTarget && (
        <CommentsSheet
          opened={!!commentTarget}
          onClose={() => setCommentTarget(null)}
          targetType={commentTarget.type}
          targetId={commentTarget.id}
        />
      )}
    </>
  );
}
