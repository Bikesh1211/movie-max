"use client";

import { ActionIcon, Box, Button, Group, Text, Title } from "@mantine/core";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Info, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { MediaImage } from "@/components/ui/MediaImage";
import { HeroSkeleton } from "@/components/ui/Skeletons";
import { TrailerPreview } from "@/components/ui/TrailerPreview";
import type { MediaCardItem } from "@/lib/media/card-item";
import { useCatalog } from "@/lib/queries/catalog";
import { useTitlePreview } from "@/lib/queries/preview";
import { genreNames } from "@/lib/tmdb/genres";
import { tmdbImage } from "@/lib/tmdb/client";

const ROTATE_MS = 12_000;
const SLIDE_COUNT = 6;

/** Long enough to read the title before the artwork gives way to motion. */
const TRAILER_DELAY_MS = 2_600;

const EASE = [0.22, 1, 0.36, 1] as const;

/** Artwork, then the trailer, then back to artwork once it has run. */
type TrailerPhase = "artwork" | "playing" | "done";

/**
 * The cinematic entry point to the app: a full-bleed backdrop of a
 * trending title that gives way to its trailer, with the primary watch
 * action laid over it.
 *
 * The trailer starts muted and a couple of seconds in — long enough to
 * take in the title first — and hands back to the artwork when it ends.
 * Rotation pauses while a trailer is playing, on hover, and on keyboard
 * focus, and doesn't run at all under reduced motion.
 */
export function HeroBanner() {
  const { items, isLoading } = useCatalog(
    { kind: "movie", category: "trending" },
    { limit: SLIDE_COUNT },
  );
  const slides = items.filter((item) => item.backdropPath);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [phase, setPhase] = useState<TrailerPhase>("artwork");
  const [phaseSlide, setPhaseSlide] = useState<number | null>(null);
  const reduceMotion = useReducedMotion();

  // Wrap during render — a shrinking result set must not strand the index.
  const activeIndex = slides.length ? index % slides.length : 0;
  const active = slides[activeIndex];
  const slideId = active?.id ?? null;

  // A new slide is a new trailer. Adjusting during render rather than in
  // an effect means the billboard never paints one slide's title over
  // the previous slide's trailer.
  if (slideId !== phaseSlide) {
    setPhaseSlide(slideId);
    setPhase("artwork");
  }

  const preview = useTitlePreview("movie", active?.id ?? 0, Boolean(active));
  const trailerKey = preview.data?.trailerKey ?? null;

  useEffect(() => {
    if (reduceMotion) return;
    const timer = setTimeout(
      () => setPhase((current) => (current === "artwork" ? "playing" : current)),
      TRAILER_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [slideId, reduceMotion]);

  const playing = phase === "playing" && Boolean(trailerKey);
  const trailerDone = phase === "done";

  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => {
    if (slides.length < 2 || paused || playing || reduceMotion) return;
    timer.current = setInterval(
      () => setIndex((current) => (current + 1) % slides.length),
      ROTATE_MS,
    );
    return () => clearInterval(timer.current);
  }, [slides.length, paused, playing, reduceMotion]);

  const replay = useCallback(() => setPhase("playing"), []);

  if (isLoading || !active) return <HeroSkeleton />;

  const certification = preview.data?.certification;

  return (
    <Box
      component="section"
      aria-label="Featured"
      aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="cine-hero"
    >
      <AnimatePresence mode="sync">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, scale: reduceMotion ? 1 : 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 1.1, ease: EASE }}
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

      {playing && trailerKey && (
        <TrailerPreview
          key={trailerKey}
          trailerKey={trailerKey}
          muted={muted}
          loop={false}
          onFinished={() => setPhase("done")}
          className="cine-trailer--hero"
        />
      )}

      {/* Two scrims: one grounds the copy, one blends into the first rail. */}
      <Box aria-hidden className="cine-hero-scrim" />

      <Box className="cine-hero-body">
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.5, ease: EASE }}
            style={{ maxWidth: "min(620px, 92%)" }}
          >
            <Text className="cine-hero-eyebrow">Trending Now</Text>

            <Title order={1} className="cine-hero-title">
              {active.title}
            </Title>

            <Group gap="sm" mt={14} align="center" wrap="wrap">
              {active.rating ? (
                <Text size="sm" fw={700} c="var(--cine-accent-soft)">
                  {Math.round(active.rating * 10)}% match
                </Text>
              ) : null}
              {active.year && (
                <Text size="sm" c="gray.3">
                  {active.year}
                </Text>
              )}
              {certification && (
                <Text span size="sm" c="gray.3" className="cine-cert">
                  {certification}
                </Text>
              )}
              {preview.data?.lengthLabel && (
                <Text size="sm" c="gray.3">
                  {preview.data.lengthLabel}
                </Text>
              )}
              <Text span size="xs" fw={700} c="gray.4" className="cine-cert">
                HD
              </Text>
            </Group>

            {active.genreIds.length > 0 && (
              <Text size="sm" c="gray.5" mt={8}>
                {genreNames(active.genreIds, 3).join("  ·  ")}
              </Text>
            )}

            {/*
              * The synopsis steps aside once the trailer takes over — two
              * things competing for attention is one too many.
              */}
            {active.overview && (
              <Text
                className="cine-hero-overview"
                data-dimmed={playing || undefined}
                lineClamp={3}
              >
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
                className="cine-btn-hero cine-btn-hero--primary"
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
                className="cine-btn-hero cine-btn-hero--ghost"
              >
                More Info
              </Button>
            </Group>
          </motion.div>
        </AnimatePresence>

        <Group justify="space-between" align="flex-end" wrap="nowrap" mt={26}>
          {slides.length > 1 ? (
            <Group gap={8} aria-label="Choose a featured title">
              {slides.map((slide, slideIndex) => (
                <SlideDot
                  key={slide.id}
                  slide={slide}
                  active={slideIndex === activeIndex}
                  onSelect={() => setIndex(slideIndex)}
                />
              ))}
            </Group>
          ) : (
            <span />
          )}

          {trailerKey && (
            <Group gap={10} wrap="nowrap">
              {trailerDone ? (
                <ActionIcon
                  onClick={replay}
                  size={40}
                  radius="xl"
                  variant="outline"
                  aria-label="Replay trailer"
                  className="cine-hero-control"
                >
                  <RotateCcw size={18} />
                </ActionIcon>
              ) : (
                <ActionIcon
                  onClick={() => setMuted((current) => !current)}
                  size={40}
                  radius="xl"
                  variant="outline"
                  aria-label={muted ? "Unmute trailer" : "Mute trailer"}
                  aria-pressed={!muted}
                  className="cine-hero-control"
                >
                  {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                </ActionIcon>
              )}

              {certification && (
                <Text className="cine-hero-rating-flag">{certification}</Text>
              )}
            </Group>
          )}
        </Group>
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
      className="cine-slide-dot"
    >
      <Box className="cine-slide-dot-bar" data-active={active || undefined} />
    </Box>
  );
}
