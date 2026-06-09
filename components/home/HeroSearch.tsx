"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  Box,
  Text,
  Group,
  Image,
  Paper,
  TextInput,
  ActionIcon,
} from "@mantine/core";
import { Search, X, Film, Tv, ArrowLeft } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { tmdbImage } from "@/lib/tmdb/client";
import type { TMDBMultiSearchResult } from "@/lib/tmdb/types";

type SearchResult = TMDBMultiSearchResult;

function isMovie(item: SearchResult): item is SearchResult & { media_type: "movie" } {
  return item.media_type === "movie";
}

function isTV(item: SearchResult): item is SearchResult & { media_type: "tv" } {
  return item.media_type === "tv";
}

export function HeroSearch() {
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) { setResults([]); return; }
    setLoading(true);
    try {
      const res = await fetch(`/api/search?query=${encodeURIComponent(q)}&type=all`);
      const json = await res.json();
      const data = (json?.data ?? []) as SearchResult[];
      setResults(
        data.filter((r) => r.media_type === "movie" || r.media_type === "tv").slice(0, 8),
      );
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleChange = (value: string) => {
    setQuery(value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(value), 300);
  };

  const updateDropdownPosition = useCallback(() => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setDropdownStyle({
        position: "fixed",
        top: rect.bottom + 6,
        left: rect.left,
        width: rect.width,
        zIndex: 9999,
      });
    }
  }, []);

  const open = () => {
    setExpanded(true);
    setTimeout(() => {
      inputRef.current?.focus();
      updateDropdownPosition();
    }, 150);
  };

  const close = () => {
    setExpanded(false);
    setQuery("");
    setResults([]);
  };

  useEffect(() => {
    if (!expanded) return;
    updateDropdownPosition();
    window.addEventListener("scroll", updateDropdownPosition, true);
    window.addEventListener("resize", updateDropdownPosition);
    return () => {
      window.removeEventListener("scroll", updateDropdownPosition, true);
      window.removeEventListener("resize", updateDropdownPosition);
    };
  }, [expanded, updateDropdownPosition, results.length]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (
        expanded &&
        containerRef.current &&
        !containerRef.current.contains(target) &&
        !portalRef.current?.contains(target)
      ) {
        close();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [expanded]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && expanded) close();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [expanded]);

  const showDropdown = (results.length > 0 || loading) && expanded;

  return (
    <Box ref={containerRef} style={{ position: "relative", zIndex: 50 }}>
      <AnimatePresence mode="wait">
        {!expanded ? (
          <motion.div
            key="icon"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.15 }}
          >
              <Box
                component="button"
                onClick={open}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  border: "1px solid rgba(255,255,255,0.15)",
                  background: "rgba(0,0,0,0.4)",
                  backdropFilter: "blur(8px)",
                  WebkitBackdropFilter: "blur(8px)",
                  color: "rgba(255,255,255,0.8)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.2s ease",
                  padding: 0,
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.2)";
                  (e.currentTarget as HTMLElement).style.color = "white";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "rgba(0,0,0,0.4)";
                  (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.8)";
                }}
              >
                <Search size={18} />
              </Box>
          </motion.div>
        ) : (
          <motion.div
            key="search"
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: 300 }}
            exit={{ opacity: 0, width: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            style={{
              overflow: "visible",
              borderRadius: 18,
              background: "rgba(0,0,0,0.55)",
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
              border: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            <TextInput
              ref={inputRef}
              placeholder="Search movies & TV shows..."
              value={query}
              onChange={(e) => handleChange(e.currentTarget.value)}
              size="sm"
              radius="xl"
              leftSection={
                <ArrowLeft
                  size={16}
                  style={{ cursor: "pointer" }}
                  onClick={close}
                />
              }
              rightSection={
                query ? (
                  <X
                    size={16}
                    style={{ cursor: "pointer", color: "rgba(255,255,255,0.5)" }}
                    onClick={() => { setQuery(""); setResults([]); inputRef.current?.focus(); }}
                  />
                ) : undefined
              }
              styles={{
                wrapper: { width: "100%" },
                input: {
                  background: "transparent",
                  border: "none",
                  color: "white",
                  height: 36,
                  fontSize: 14,
                  paddingRight: query ? 32 : 12,
                },
                section: { color: "rgba(255,255,255,0.5)" },
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {mounted && showDropdown && createPortal(
        <Box ref={portalRef} style={dropdownStyle}>
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <Paper
              shadow="xl"
              radius="md"
              style={{
                background: "rgba(15,15,22,0.97)",
                backdropFilter: "blur(16px)",
                border: "1px solid rgba(255,255,255,0.08)",
                overflow: "hidden",
              }}
            >
            {loading ? (
              <Box px="md" py="lg">
                <Box
                  style={{
                    height: 14,
                    width: "60%",
                    borderRadius: 4,
                    margin: "0 auto",
                    background: "linear-gradient(90deg, rgba(255,255,255,0.04), rgba(255,255,255,0.1), rgba(255,255,255,0.04))",
                    backgroundSize: "200% 100%",
                    animation: "shimmer 1.5s ease-in-out infinite",
                  }}
                />
              </Box>
            ) : (
              results.map((item, idx) => {
                const movie = isMovie(item) ? item : null;
                const tv = isTV(item) ? item : null;
                if (!movie && !tv) return null;
                const href = movie ? `/movies/${movie.id}` : `/tv/${tv!.id}`;
                const title = movie ? movie.title : tv!.name;
                const year = movie
                  ? movie.release_date?.slice(0, 4)
                  : tv!.first_air_date?.slice(0, 4);
                const rating = (movie ?? tv!)!.vote_average?.toFixed(1);
                const poster = movie ? movie.poster_path : tv!.poster_path;

                return (
                  <Box
                    key={`${item.media_type}-${item.id}`}
                    component={Link}
                    href={href}
                    onClick={close}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "10px 14px",
                      textDecoration: "none",
                      borderBottom: idx < results.length - 1
                        ? "1px solid rgba(255,255,255,0.04)"
                        : undefined,
                      transition: "background 0.15s",
                    }}
                    onMouseEnter={(e: React.MouseEvent) => {
                      (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)";
                    }}
                    onMouseLeave={(e: React.MouseEvent) => {
                      (e.currentTarget as HTMLElement).style.background = "transparent";
                    }}
                  >
                    <Image
                      src={tmdbImage.poster(poster, "w92") ?? ""}
                      alt=""
                      w={34}
                      h={51}
                      fit="cover"
                      radius="sm"
                      style={{ flexShrink: 0, boxShadow: "0 4px 12px rgba(0,0,0,0.4)" }}
                      fallbackSrc="https://placehold.co/34x51?text=+"
                    />
                    <Box style={{ flex: 1, minWidth: 0 }}>
                      <Text size="sm" fw={500} c="white" lineClamp={1}>
                        {title}
                      </Text>
                      <Group gap={8} align="center" mt={2}>
                        <Group gap={4} align="center">
                          {movie ? (
                            <Film size={10} color="rgba(255,255,255,0.35)" />
                          ) : (
                            <Tv size={10} color="rgba(255,255,255,0.35)" />
                          )}
                          <Text size="10px" c="dimmed">
                            {movie ? "Movie" : "TV"}
                          </Text>
                        </Group>
                        {year && <Text size="10px" c="dimmed">{year}</Text>}
                        {rating && <Text size="10px" c="yellow.6">★ {rating}</Text>}
                      </Group>
                    </Box>
                  </Box>
                );
              })
            )}
            </Paper>
          </motion.div>
        </Box>,
        document.body,
      )}
    </Box>
  );
}
