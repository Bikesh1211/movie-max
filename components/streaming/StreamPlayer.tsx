"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Box,
  Group,
  Text,
  ActionIcon,
  Tooltip,
} from "@mantine/core";
import {
  Play,
  Pause,
  Maximize,
  Minimize,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getStreamingConfig } from "@/lib/streaming/config";
import type { TMDBTVSeason } from "@/lib/tmdb/types";

interface StreamPlayerProps {
  tmdbId: number;
  kind: "movie" | "tv";
  title?: string;
  seasons?: TMDBTVSeason[];
}

export function StreamPlayer({ tmdbId, kind, title, seasons }: StreamPlayerProps) {
  const config = getStreamingConfig();
  const [activeIndex] = useState(0);
  const [season, setSeason] = useState(
    seasons && seasons.length > 0
      ? seasons.find((s) => s.season_number > 0)?.season_number ?? 1
      : 1,
  );
  const [episode, setEpisode] = useState(1);
  const [showPlayer, setShowPlayer] = useState(false);
  const [loading, setLoading] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const hideTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const showControls = useCallback(() => {
    setControlsVisible(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    if (showPlayer && !isPaused) {
      hideTimerRef.current = setTimeout(() => setControlsVisible(false), 3000);
    }
  }, [showPlayer, isPaused]);

  useEffect(() => {
    if (showPlayer) {
      setControlsVisible(true);
      hideTimerRef.current = setTimeout(() => setControlsVisible(false), 3000);
    }
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [showPlayer]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!showPlayer) return;
      if (e.key === "Escape") {
        e.preventDefault();
        setShowPlayer(false);
      }
      if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        toggleFullscreen();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [showPlayer]);

  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, []);

  function toggleFullscreen() {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  function togglePlay() {
    setIsPaused((p) => !p);
    showControls();
  }

  function switchSource(newSrc: string) {
    setLoading(true);
    if (iframeRef.current) {
      iframeRef.current.src = newSrc;
    }
  }

  if (!config.enabled || config.providers.length === 0) return null;

  const provider = config.providers[activeIndex] ?? config.providers[0];
  if (!provider) return null;

  const src =
    kind === "movie"
      ? provider.movieUrl(tmdbId)
      : provider.tvUrl(tmdbId, season, episode);

  const currentSeason = seasons?.find((s) => s.season_number === season);
  const maxEpisode = currentSeason?.episode_count ?? 12;

  const seasonOptions = (seasons ?? [])
    .filter((s) => s.season_number > 0)
    .map((s) => ({
      value: String(s.season_number),
      label: `S${s.season_number}`,
    }));

  const episodeOptions = Array.from({ length: maxEpisode }, (_, i) => ({
    value: String(i + 1),
    label: `Ep ${i + 1}`,
  }));

  const hasSeasonPicker = kind === "tv" && seasonOptions.length > 0;

  return (
    <>
      {!showPlayer && (
        <Box
          component="button"
          onClick={() => {
            setLoading(true);
            setShowPlayer(true);
          }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "14px 36px",
            border: "none",
            borderRadius: 12,
            cursor: "pointer",
            background: "linear-gradient(135deg, #7c3aed, #a855f7)",
            boxShadow: "0 4px 24px rgba(124,58,237,0.4)",
            color: "white",
            fontFamily: "inherit",
            fontSize: 16,
            fontWeight: 600,
            outline: "none",
            transition: "box-shadow 0.2s, transform 0.15s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = "0 6px 32px rgba(124,58,237,0.55)";
            e.currentTarget.style.transform = "translateY(-2px)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = "0 4px 24px rgba(124,58,237,0.4)";
            e.currentTarget.style.transform = "none";
          }}
        >
          <Play size={22} fill="white" />
          Play
        </Box>
      )}

      <AnimatePresence>
        {showPlayer && (
          <motion.div
            key="stream-player"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            ref={containerRef}
            onMouseMove={showControls}
            onTouchStart={showControls}
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 30,
              background: "#000",
              overflow: "hidden",
            }}
          >
            {/* Loading bar */}
            {loading && (
              <Box
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 3,
                  zIndex: 40,
                  background: "linear-gradient(90deg, #7c3aed, #a855f7)",
                  animation: "pb 1.4s ease-in-out infinite",
                }}
              />
            )}
            <style>{`@keyframes pb{0%{opacity:0.4}50%{opacity:1}100%{opacity:0.4}}`}</style>

            {/* Loading spinner */}
            {loading && (
              <Box
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 35,
                  background: "#000",
                }}
              >
                <Box
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: "50%",
                    border: "2px solid rgba(255,255,255,0.06)",
                    borderTopColor: "#a855f7",
                    animation: "sp 0.7s linear infinite",
                  }}
                />
                <style>{`@keyframes sp{to{transform:rotate(360deg)}}`}</style>
              </Box>
            )}

            {/* Iframe */}
            <iframe
              ref={iframeRef}
              src={src}
              title={title || "Stream"}
              allowFullScreen
              allow="autoplay; fullscreen"
              onLoad={() => setLoading(false)}
              style={{
                width: "100%",
                height: "100%",
                border: "none",
              }}
            />

            {/* Top bar */}
            <motion.div
              initial={false}
              animate={{ opacity: controlsVisible ? 1 : 0 }}
              transition={{ duration: 0.2 }}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                padding: "14px 20px",
                zIndex: 32,
                background: "linear-gradient(180deg, rgba(0,0,0,0.6) 0%, transparent 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                pointerEvents: controlsVisible ? "auto" : "none",
              }}
            >
              <Group gap={12}>
                {title && (
                  <Text
                    size="sm"
                    fw={600}
                    c="white"
                    style={{
                      textShadow: "0 1px 4px rgba(0,0,0,0.5)",
                      maxWidth: 320,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {title}
                  </Text>
                )}
                {hasSeasonPicker && (
                  <Group gap={4}>
                    <Box
                      component="select"
                      value={String(season)}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                        const v = Number(e.target.value);
                        setSeason(v);
                        setEpisode(1);
                        switchSource(provider.tvUrl(tmdbId, v, 1));
                      }}
                      style={{
                        background: "rgba(0,0,0,0.4)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: 6,
                        color: "white",
                        fontSize: 11,
                        padding: "3px 8px",
                        cursor: "pointer",
                        outline: "none",
                      }}
                    >
                      {seasonOptions.map((o) => (
                        <option key={o.value} value={o.value} style={{ background: "#111" }}>
                          {o.label}
                        </option>
                      ))}
                    </Box>
                    <Box
                      component="select"
                      value={String(episode)}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                        const v = Number(e.target.value);
                        setEpisode(v);
                        switchSource(provider.tvUrl(tmdbId, season, v));
                      }}
                      style={{
                        background: "rgba(0,0,0,0.4)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: 6,
                        color: "white",
                        fontSize: 11,
                        padding: "3px 8px",
                        cursor: "pointer",
                        outline: "none",
                      }}
                    >
                      {episodeOptions.map((o) => (
                        <option key={o.value} value={o.value} style={{ background: "#111" }}>
                          {o.label}
                        </option>
                      ))}
                    </Box>
                  </Group>
                )}
              </Group>

              <Tooltip label="Close">
                <ActionIcon
                  variant="subtle"
                  radius="xl"
                  size="sm"
                  style={{ background: "rgba(255,255,255,0.08)" }}
                  onClick={(e) => { e.stopPropagation(); setShowPlayer(false); }}
                >
                  <X size={14} />
                </ActionIcon>
              </Tooltip>
            </motion.div>

            {/* Bottom bar */}
            <motion.div
              initial={false}
              animate={{ opacity: controlsVisible ? 1 : 0 }}
              transition={{ duration: 0.2 }}
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                padding: "20px 20px 22px",
                zIndex: 32,
                background: "linear-gradient(0deg, rgba(0,0,0,0.65) 0%, transparent 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                pointerEvents: controlsVisible ? "auto" : "none",
              }}
            >
              <Tooltip label={isPaused ? "Play" : "Pause"}>
                <ActionIcon
                  variant="subtle"
                  radius="xl"
                  size="lg"
                  style={{ background: "rgba(255,255,255,0.06)" }}
                  onClick={(e) => { e.stopPropagation(); togglePlay(); }}
                >
                  {isPaused ? <Play size={20} fill="white" /> : <Pause size={20} fill="white" />}
                </ActionIcon>
              </Tooltip>

              <Tooltip label={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}>
                <ActionIcon
                  variant="subtle"
                  radius="xl"
                  size="md"
                  style={{ background: "rgba(255,255,255,0.06)" }}
                  onClick={(e) => { e.stopPropagation(); toggleFullscreen(); }}
                >
                  {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
                </ActionIcon>
              </Tooltip>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
