"use client";

import { useRef, useState, useEffect } from "react";
import { Box, Text } from "@mantine/core";
import { Dice1, Flame, Star, Clock, Search, Sparkles, Waves, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

const actions = [
  { label: "Pick for Me", icon: Dice1, href: "/pick", color: "#f59e0b" },
  { label: "Search", icon: Search, href: "/search", color: "#a855f7" },
  { label: "Trending", icon: Flame, href: "/movies", color: "#ef4444" },
  { label: "Top Rated", icon: Star, href: "/movies?tab=top_rated", color: "#F59E0B" },
  { label: "Upcoming", icon: Clock, href: "/movies?tab=upcoming", color: "#3b82f6" },
  { label: "New & Popular", icon: Sparkles, href: "/explore", color: "#7C3AED" },
  { label: "Movie Surfer", icon: Waves, href: "/surfer", color: "#06b6d4" },
];

export function QuickActionBar() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    checkScroll();
    el.addEventListener("scroll", checkScroll);
    window.addEventListener("resize", checkScroll);
    return () => {
      el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, []);

  const scroll = (dir: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const amount = 200;
    el.scrollBy({ left: dir === "left" ? -amount : amount, behavior: "smooth" });
  };

  return (
    <Box px="md" maw={1200} mx="auto" mt={20}>
      <Box style={{ position: "relative" }}>
        {canScrollLeft && (
          <Box
            component="button"
            onClick={() => scroll("left")}
            style={{
              position: "absolute",
              left: 0,
              top: "50%",
              transform: "translateY(-50%)",
              zIndex: 2,
              width: 28,
              height: 28,
              borderRadius: 14,
              border: "1px solid rgba(255,255,255,0.1)",
              background: "rgba(0,0,0,0.6)",
              backdropFilter: "blur(8px)",
              color: "rgba(255,255,255,0.7)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 0,
            }}
          >
            <ChevronLeft size={16} />
          </Box>
        )}

        <Box
          ref={scrollRef}
          style={{
            overflowX: "auto",
            scrollbarWidth: "none",
            scrollSnapType: "x mandatory",
            WebkitOverflowScrolling: "touch",
            display: "flex",
            gap: 8,
            padding: "4px 0",
          }}
        >
          <Box
            style={{
              display: "flex",
              gap: 8,
              flexShrink: 0,
              paddingLeft: canScrollLeft ? 8 : 0,
              paddingRight: canScrollRight ? 8 : 0,
            }}
          >
            {actions.map((item) => (
              <Box
                key={item.label}
                component={Link}
                href={item.href}
                scroll={false}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "12px 22px",
                  borderRadius: 999,
                  border: "none",
                  cursor: "pointer",
                  fontSize: 14,
                  fontWeight: 600,
                  background: "rgba(255,255,255,0.06)",
                  color: "rgba(255,255,255,0.8)",
                  textDecoration: "none",
                  whiteSpace: "nowrap",
                  transition: "all 0.2s ease",
                  flexShrink: 0,
                  scrollSnapAlign: "start",
                }}
              >
                <item.icon size={18} color={item.color} />
                <Text size="sm">{item.label}</Text>
              </Box>
            ))}
          </Box>
        </Box>

        {canScrollRight && (
          <Box
            component="button"
            onClick={() => scroll("right")}
            style={{
              position: "absolute",
              right: 0,
              top: "50%",
              transform: "translateY(-50%)",
              zIndex: 2,
              width: 28,
              height: 28,
              borderRadius: 14,
              border: "1px solid rgba(255,255,255,0.1)",
              background: "rgba(0,0,0,0.6)",
              backdropFilter: "blur(8px)",
              color: "rgba(255,255,255,0.7)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 0,
            }}
          >
            <ChevronRight size={16} />
          </Box>
        )}
      </Box>
    </Box>
  );
}
