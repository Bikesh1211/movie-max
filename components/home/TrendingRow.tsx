"use client";

import { useRef } from "react";
import {
  Box,
  Text,
  Group,
  Image,
  Paper,
  Title,
} from "@mantine/core";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { tmdbImage } from "@/lib/tmdb/client";
import { api } from "@/lib/queries/client";
import { useMoviesList } from "@/lib/queries/movies";
import type { TMDBMovieListItem } from "@/lib/tmdb/types";

interface TrendingRowProps {
  title: string;
  category?: string;
  genre?: number;
  endpoint?: string;
}

export function TrendingRow({ title, category = "trending", genre, endpoint }: TrendingRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const stdQuery = useMoviesList(
    genre ? { category: "popular", genre: String(genre) } : { category },
  );

  const customQuery = useQuery({
    queryKey: ["trending-row-custom", endpoint],
    queryFn: () => api<{ data: TMDBMovieListItem[] }>(endpoint!),
    select: (res) => res.data,
    enabled: !!endpoint,
  });

  const rawItems = endpoint ? customQuery.data : stdQuery.data;
  const loading = endpoint ? customQuery.isLoading : stdQuery.isLoading;
  const items = (rawItems ?? []).slice(0, 15);

  const scroll = (dir: "left" | "right") => {
    if (!scrollRef.current) return;
    const amount = scrollRef.current.clientWidth * 0.6;
    scrollRef.current.scrollBy({ left: dir === "left" ? -amount : amount, behavior: "smooth" });
  };

  if (!loading && items.length === 0) return null;

  return (
    <Box px="md" maw={1200} mx="auto" py="md">
      <Group justify="space-between" mb="sm">
        <Title order={4} size={20} style={{ fontFamily: "var(--font-display)" }}>
          {title}
        </Title>
        <Group gap={4}>
          <Box
            component="button"
            onClick={() => scroll("left")}
            style={{
              width: 32,
              height: 32,
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.1)",
              background: "rgba(255,255,255,0.05)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ChevronLeft size={16} />
          </Box>
          <Box
            component="button"
            onClick={() => scroll("right")}
            style={{
              width: 32,
              height: 32,
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.1)",
              background: "rgba(255,255,255,0.05)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ChevronRight size={16} />
          </Box>
        </Group>
      </Group>

      <Box
        ref={scrollRef}
        style={{
          display: "flex",
          gap: 12,
          overflowX: "auto",
          scrollbarWidth: "none",
          scrollBehavior: "smooth",
          paddingBottom: 8,
        }}
      >
        {loading
          ? Array.from({ length: 8 }).map((_, i) => (
              <Box key={i} style={{ flexShrink: 0, width: 140 }}>
                <Box
                  style={{
                    height: 210,
                    borderRadius: 12,
                    background: "rgba(255,255,255,0.04)",
                  }}
                />
                <Box
                  style={{
                    height: 14,
                    width: "80%",
                    borderRadius: 4,
                    marginTop: 8,
                    background: "rgba(255,255,255,0.04)",
                  }}
                />
              </Box>
            ))
          : items.map((item) => (
              <Box
                key={item.id}
                component={Link}
                href={`/movies/${item.id}`}
                style={{
                  flexShrink: 0,
                  width: 140,
                  textDecoration: "none",
                  position: "relative",
                }}
              >
                <Paper
                  radius="md"
                  style={{
                    overflow: "hidden",
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    transition: "all 0.25s ease",
                  }}
                >
                  <Box style={{ position: "relative", aspectRatio: "2/3" }}>
                    <Image
                      src={tmdbImage.poster(item.poster_path, "w342") ?? ""}
                      alt={item.title}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                    <Box
                      style={{
                        position: "absolute",
                        bottom: 0,
                        left: 0,
                        right: 0,
                        padding: "6px 8px",
                        background: "linear-gradient(to top, rgba(0,0,0,0.85), transparent)",
                      }}
                    >
                      <Text size="xs" fw={600} lineClamp={1} c="white">
                        {item.title}
                      </Text>
                      <Group gap={4} align="center">
                        <Star size={10} fill="#F59E0B" color="#F59E0B" />
                        <Text size="10px" c="yellow.5">
                          {item.vote_average?.toFixed(1)}
                        </Text>
                        {item.release_date && (
                          <Text size="10px" c="gray.5">
                            {item.release_date.slice(0, 4)}
                          </Text>
                        )}
                      </Group>
                    </Box>
                  </Box>
                </Paper>
              </Box>
            ))}
      </Box>
    </Box>
  );
}
