"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Box, Text, Center, Loader } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { useMantineTheme } from "@mantine/core";
import { ReelsFeedPanel } from "@/components/reels/ReelsFeedPanel";
import { DiscoveryPanel } from "@/components/reels/DiscoveryPanel";
import { MobileReelDrawer, type MobileReelDrawerHandle } from "@/components/reels/MobileReelDrawer";

interface ReelItem {
  id: string;
  trailerKey: string;
  trailerName: string | null;
  movieId: number;
  movieTitle: string;
  moviePoster: string | null;
  movieBackdrop: string | null;
  caption: string | null;
  voteAverage: number;
  releaseDate: string | null;
  genreIds: number[];
  likes: number;
}

const MAX_BACK = 2;
const FETCH_BUFFER = 4;

export default function ReelsPage() {
  const theme = useMantineTheme();
  const isDesktop = useMediaQuery(`(min-width: ${theme.breakpoints?.lg ?? "62em"})`);

  const [reels, setReels] = useState<ReelItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const fetchedPages = useRef(new Set<number>());
  const drawerRef = useRef<MobileReelDrawerHandle>(null);
  const skippedRef = useRef<Set<number>>(new Set());

  // Load skipped trailers from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem("skippedTrailers");
      if (raw) {
        const ids: number[] = JSON.parse(raw);
        skippedRef.current = new Set(ids);
      }
    } catch { /* ignore */ }
  }, []);

  // Fetch reels
  const fetchReels = useCallback(async (pageNum: number, append = false) => {
    if (fetchedPages.current.has(pageNum)) return;
    fetchedPages.current.add(pageNum);

    try {
      if (append) setLoadingMore(true);
      else setLoading(true);

      const exclude = [...skippedRef.current].join(",");
      const res = await fetch(`/api/reels?page=${pageNum}&seed=0${exclude ? `&exclude=${exclude}` : ""}`);
      const json = await res.json();
      const items: ReelItem[] = json.data || [];

      if (items.length === 0) {
        setHasMore(false);
      } else {
        setReels((prev) => (append ? [...prev, ...items] : items));
        setHasMore(json.meta?.hasMore ?? items.length >= 5);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchReels(1, false);
    return () => { fetchedPages.current.clear(); };
  }, [fetchReels]);

  // Load more when near end
  useEffect(() => {
    if (!hasMore || loadingMore || loading) return;
    if (currentIndex >= reels.length - FETCH_BUFFER) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchReels(nextPage, true);
    }
  }, [currentIndex, reels.length, hasMore, loadingMore, loading, page, fetchReels]);

  // Trim old reels beyond MAX_BACK
  useEffect(() => {
    if (currentIndex > MAX_BACK) {
      const trimCount = currentIndex - MAX_BACK;
      setReels((prev) => prev.slice(trimCount));
      setCurrentIndex((prev) => prev - trimCount);
    }
  }, [currentIndex]);

  const goNext = useCallback(() => {
    if (currentIndex < reels.length - 1) setCurrentIndex((i) => i + 1);
  }, [currentIndex, reels.length]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) setCurrentIndex((i) => i - 1);
  }, [currentIndex]);

  const handleSkip = useCallback(() => {
    const reel = reels[currentIndex];
    if (!reel) return;
    skippedRef.current.add(reel.movieId);
    try {
      localStorage.setItem("skippedTrailers", JSON.stringify([...skippedRef.current]));
    } catch { /* ignore */ }
    setReels((prev) => prev.filter((r) => r.id !== reel.id));
  }, [reels, currentIndex]);

  const handleSearch = useCallback(() => {
    drawerRef.current?.open();
    setTimeout(() => {
      document.getElementById("reel-search-input")?.focus();
    }, 350);
  }, []);

  // Play a movie's trailer in the main left reels player
  const handlePlayReel = useCallback(
    (movie: { id: number; title: string; poster_path: string | null; backdrop_path: string | null; overview: string | null; vote_average: number; release_date: string | null; genre_ids: number[] }, trailerKey: string) => {
      const newReel: ReelItem = {
        id: `reel-${movie.id}-${Date.now()}`,
        trailerKey,
        trailerName: null,
        movieId: movie.id,
        movieTitle: movie.title,
        moviePoster: movie.poster_path,
        movieBackdrop: movie.backdrop_path,
        caption: movie.overview || null,
        voteAverage: movie.vote_average || 0,
        releaseDate: movie.release_date || null,
        genreIds: movie.genre_ids || [],
        likes: 0,
      };
      setReels((prev) => [...prev, newReel]);
      setCurrentIndex(reels.length);
      drawerRef.current?.close();
    },
    [reels.length],
  );

  // Desktop: two columns
  if (isDesktop) {
    return (
      <Box
        style={{
          display: "flex",
          height: "100dvh",
          background: "#0a0a0f",
        }}
      >
        {/* Left panel: Reels Feed */}
        <Box
          style={{
            flex: 1,
            minWidth: 0,
            borderRight: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <ReelsFeedPanel
            reels={reels}
            currentIndex={currentIndex}
            onNext={goNext}
            onPrev={goPrev}
            onSkip={handleSkip}
            loading={loading}
            loadingMore={loadingMore}
          />
        </Box>

        {/* Right panel: Discovery */}
        <Box
          style={{
            width: 400,
            flexShrink: 0,
            overflowY: "auto",
            overflowX: "hidden",
          }}
        >
          <DiscoveryPanel onPlayReel={handlePlayReel} />
        </Box>
      </Box>
    );
  }

  // Mobile: single column + bottom drawer
  if (loading) {
    return (
      <Center h="calc(100dvh - 64px)" style={{ background: "#0a0a0f" }}>
        <Box style={{ textAlign: "center" }}>
          <Loader color="violet" size="lg" />
          <Text size="sm" c="dimmed" mt="md">Loading trailers...</Text>
        </Box>
      </Center>
    );
  }

  if (!reels[currentIndex]) {
    return (
      <Center h="calc(100dvh - 64px)" style={{ background: "#0a0a0f" }}>
        <Text c="dimmed" size="sm">No trailers available right now.</Text>
      </Center>
    );
  }

  return (
    <Box style={{ position: "relative", height: "calc(100dvh - 64px)", background: "#000" }}>
      {/* Full reels feed */}
      <ReelsFeedPanel
        reels={reels}
        currentIndex={currentIndex}
        onNext={goNext}
        onPrev={goPrev}
        onSkip={handleSkip}
        loading={loading}
        loadingMore={loadingMore}
        onSearch={handleSearch}
      />

      {/* Bottom drawer for discovery */}
      <MobileReelDrawer ref={drawerRef}>
        <DiscoveryPanel onPlayReel={handlePlayReel} />
      </MobileReelDrawer>
    </Box>
  );
}
