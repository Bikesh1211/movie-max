"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { Box, Text, Image, Group, TextInput, Paper, Loader, Anchor } from "@mantine/core";
import { Search, Star } from "lucide-react";
import Link from "next/link";
import { tmdbImage } from "@/lib/tmdb/client";
import type { TMDBMovieListItem } from "@/lib/tmdb/types";

interface MovieSearchInputProps {
  onSelectMovie: (movie: TMDBMovieListItem) => void;
}

export function MovieSearchInput({ onSelectMovie }: MovieSearchInputProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<TMDBMovieListItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [focused, setFocused] = useState(false);
  const debounceRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const doSearch = useCallback(async (q: string) => {
    if (q.trim().length < 2) {
      setResults([]);
      return;
    }
    setSearching(true);
    try {
      const res = await fetch(`/api/movies?query=${encodeURIComponent(q.trim())}&page=1`);
      const json = await res.json();
      setResults((json.data || []).slice(0, 6));
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  }, []);

  const handleChange = useCallback(
    (value: string) => {
      setQuery(value);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = window.setTimeout(() => doSearch(value), 350);
    },
    [doSearch],
  );

  useEffect(() => {
    const handler = (e: MouseEvent | TouchEvent) => {
      const target = "touches" in e ? (e as TouchEvent).changedTouches[0] : (e as MouseEvent);
      if (containerRef.current && !containerRef.current.contains(target.target as Node)) {
        setFocused(false);
      }
    };
    const keyHandler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setFocused(false);
        (document.activeElement as HTMLElement)?.blur();
      }
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("touchstart", handler, { passive: true });
    document.addEventListener("keydown", keyHandler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("touchstart", handler);
      document.removeEventListener("keydown", keyHandler);
    };
  }, []);

  const showDropdown = focused && (results.length > 0 || (searching && query.trim().length >= 2));

  return (
    <Box ref={containerRef} style={{ position: "relative" }}>
      <TextInput
        id="reel-search-input"
        placeholder="Search movies..."
        value={query}
        onChange={(e) => handleChange(e.currentTarget.value)}
        onFocus={() => setFocused(true)}
        leftSection={<Search size={16} />}
        rightSection={searching ? <Loader size={14} /> : undefined}
        styles={{
          input: {
            background: "rgba(255,255,255,0.05)",
            border: "1px solid var(--mantine-color-default-border)",
            borderRadius: 12,
            fontSize: 14,
          },
        }}
      />

      {showDropdown && (
        <Paper
          radius="md"
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            zIndex: 50,
            marginTop: 4,
            maxHeight: 360,
            overflowY: "auto",
            background: "var(--mantine-color-cineSphereDark-2)",
            border: "1px solid var(--mantine-color-default-border)",
          }}
        >
          {results.map((movie) => (
            <Box
              key={movie.id}
              px="sm"
              py={8}
              style={{
                display: "flex",
                gap: 10,
                alignItems: "center",
                cursor: "pointer",
                transition: "background 0.15s",
              }}
              onMouseDown={() => {
                onSelectMovie(movie);
                setFocused(false);
                setQuery("");
                setResults([]);
              }}
            >
              <Image
                src={tmdbImage.poster(movie.poster_path, "w92") ?? "/placeholder-poster.svg"}
                alt=""
                w={36}
                h={54}
                fit="cover"
                radius={4}
              />
              <Box style={{ flex: 1, minWidth: 0 }}>
                <Text size="sm" fw={500} truncate>
                  {movie.title}
                </Text>
                <Group gap={6}>
                  {movie.release_date && (
                    <Text size="xs" c="dimmed">
                      {movie.release_date.slice(0, 4)}
                    </Text>
                  )}
                  {movie.vote_average > 0 && (
                    <Group gap={3}>
                      <Star size={10} fill="#f59e0b" color="#f59e0b" />
                      <Text size="xs" c="yellow.5">
                        {movie.vote_average.toFixed(1)}
                      </Text>
                    </Group>
                  )}
                </Group>
              </Box>
              <Anchor
                component={Link}
                href={`/movies/${movie.id}`}
                size="xs"
                c="violet.4"
                onClick={(e: React.MouseEvent) => e.stopPropagation()}
                style={{ textDecoration: "none", flexShrink: 0 }}
              >
                View
              </Anchor>
            </Box>
          ))}
        </Paper>
      )}
    </Box>
  );
}
