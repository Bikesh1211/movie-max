"use client";

import { Badge, Box, Button, Group, Text, Title } from "@mantine/core";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Info, Play, Star } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { MediaImage } from "@/components/ui/MediaImage";
import type { MediaCardItem } from "@/lib/media/card-item";
import { useCatalog } from "@/lib/queries/catalog";
import { genreNames } from "@/lib/tmdb/genres";
import { tmdbImage } from "@/lib/tmdb/client";

const ROTATE_MS = 9000;
const SLIDE_COUNT = 6;

/**
 * The cinematic entry point to the app: a full-bleed backdrop of a
 * trending title with the primary watch action.
 *
 * Rotation pauses on hover and on keyboard focus, and doesn't run at
 * all when the visitor has asked for reduced motion.
 */
export function HeroBanner() {
  const { items, isLoading } = useCatalog(
    { kind: "movie", category: "trending" },
    { limit: SLIDE_COUNT },
  );
  const slides = items.filter((item) => item.backdropPath);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);

  useEffect(() => {
    if (slides.length < 2 || paused || reduceMotion) return;
    timer.current = setInterval(
      () => setIndex((current) => (current + 1) % slides.length),
      ROTATE_MS,
    );
    return () => clearInterval(timer.current);
  }, [slides.length, paused, reduceMotion]);

  const select = useCallback((next: number) => {
    setIndex(next);
  }, []);

  if (isLoading || slides.length === 0) {
    return <HeroSkeleton />;
  }

  // Wrap during render — a shrinking result set must not strand the index.
  const activeIndex = index % slides.length;
  const active = slides[activeIndex];

  return (
    <Box
      component="section"
      aria-label="Featured"
      aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      style={{
        position: "relative",
        height: "clamp(460px, 85vh, 960px)",
        overflow: "hidden",
        marginBottom: "calc(var(--cine-row-gap) * -1)",
      }}
    >
      <AnimatePresence mode="sync">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, scale: reduceMotion ? 1 : 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 1.1, ease: [0.22, 1, 0.36, 1] }}
          style={{ position: "absolute", inset: 0 }}
        >
          <MediaImage
            src={tmdbImage.backdrop(active.backdropPath, "original")}
            alt=""
            sizes="100vw"
            priority
          />
        </motion.div>
      </AnimatePresence>

      {/* Two scrims: one grounds the copy, one blends into the first rail. */}
      <Box
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(77deg, rgba(8,8,12,0.92) 0%, rgba(8,8,12,0.72) 34%, transparent 62%), linear-gradient(to top, var(--mantine-color-body) 0%, rgba(8,8,12,0.55) 18%, transparent 52%)",
        }}
      />

      <Box
        style={{
          position: "relative",
          zIndex: 1,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          gap: 20,
          // Bottom padding keeps the copy clear of the row that the
          // billboard fades into; top padding clears the fixed header.
          padding:
            "var(--cine-header-height) var(--cine-gutter) clamp(80px, 16vh, 190px)",
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
            style={{ maxWidth: "min(620px, 92%)" }}
          >
            <Badge
              variant="light"
              color="cineSphereViolet"
              radius="sm"
              size="sm"
              mb={16}
              styles={{ label: { letterSpacing: "0.08em", fontWeight: 700 } }}
            >
              TRENDING NOW
            </Badge>

            <Title
              order={1}
              c="white"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(2.5rem, 6vw, 5rem)",
                lineHeight: 1.02,
                letterSpacing: "-0.03em",
                textShadow: "0 2px 24px rgba(0,0,0,0.6)",
              }}
            >
              {active.title}
            </Title>

            <Group gap="sm" mt={14} align="center">
              {active.rating && (
                <Group gap={5} align="center">
                  <Star size={15} fill="var(--cine-gold)" color="var(--cine-gold)" />
                  <Text size="sm" fw={700} c="white">
                    {active.rating.toFixed(1)}
                  </Text>
                </Group>
              )}
              {active.year && (
                <Text size="sm" c="gray.4">
                  {active.year}
                </Text>
              )}
              <Text size="sm" c="gray.4">
                {genreNames(active.genreIds).join(" · ")}
              </Text>
            </Group>

            {active.overview && (
              <Text size="md" c="gray.3" mt={14} lineClamp={3} style={{ lineHeight: 1.65 }}>
                {active.overview}
              </Text>
            )}

            <Group gap="sm" mt={28}>
              <Button
                component={Link}
                href={`${active.href}?play=1`}
                size="lg"
                radius="sm"
                leftSection={<Play size={20} fill="currentColor" />}
                styles={{
                  root: { background: "white", color: "#08080c", paddingInline: 28 },
                }}
              >
                Play
              </Button>
              <Button
                component={Link}
                href={active.href}
                size="lg"
                radius="sm"
                variant="default"
                leftSection={<Info size={20} />}
                styles={{
                  root: {
                    background: "rgba(109,109,110,0.7)",
                    border: "none",
                    color: "white",
                    paddingInline: 28,
                  },
                }}
              >
                More Info
              </Button>
            </Group>
          </motion.div>
        </AnimatePresence>

        {slides.length > 1 && (
          <Group gap={8} aria-label="Choose a featured title">
            {slides.map((slide, slideIndex) => (
              <SlideDot
                key={slide.id}
                slide={slide}
                active={slideIndex === activeIndex}
                onSelect={() => select(slideIndex)}
              />
            ))}
          </Group>
        )}
      </Box>
    </Box>
  );
}

function SlideDot({
  slide,
  active,
  onSelect,
}: {
  slide: MediaCardItem;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <Box
      component="button"
      type="button"
      aria-current={active ? "true" : undefined}
      aria-label={`Show ${slide.title}`}
      onClick={onSelect}
      style={{
        // A 4px bar reads as premium but is impossible to tap, so the
        // button pads it out to a 24px target and stays transparent.
        display: "block",
        padding: "10px 0",
        border: "none",
        background: "none",
        cursor: "pointer",
      }}
    >
      <Box
        style={{
          height: 4,
          width: active ? 40 : 20,
          borderRadius: 999,
          background: active ? "white" : "rgba(255,255,255,0.35)",
          transition:
            "width var(--cine-duration) var(--cine-ease-out), background var(--cine-duration)",
        }}
      />
    </Box>
  );
}

function HeroSkeleton() {
  return (
    <Box
      aria-hidden
      style={{
        position: "relative",
        height: "clamp(460px, 85vh, 960px)",
        background: "var(--cine-layer-1)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        padding: "0 var(--cine-gutter) clamp(80px, 16vh, 190px)",
      }}
    >
      <Box className="cine-shimmer" style={{ height: 22, width: 130, borderRadius: 6 }} />
      <Box
        className="cine-shimmer"
        style={{ height: 56, width: "min(520px, 70%)", borderRadius: 8, marginTop: 18 }}
      />
      <Box
        className="cine-shimmer"
        style={{ height: 14, width: "min(600px, 80%)", borderRadius: 4, marginTop: 18 }}
      />
      <Box
        className="cine-shimmer"
        style={{ height: 44, width: 260, borderRadius: 999, marginTop: 28 }}
      />
    </Box>
  );
}
