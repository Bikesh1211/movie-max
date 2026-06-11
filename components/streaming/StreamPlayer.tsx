"use client";

import { useState, useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from "react";
import {
  Box,
  Text,
  Group,
} from "@mantine/core";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";
import { getStreamingConfig } from "@/lib/streaming/config";
import { useTVSeasonEpisodes } from "@/lib/queries/tv";
import type { TMDBTVSeason } from "@/lib/tmdb/types";

export interface StreamPlayerHandle {
  open: (seasonNum?: number, episodeNum?: number) => void;
}

const FALLBACK_TIMEOUT = 8_000;

interface StreamPlayerProps {
  tmdbId: number;
  kind: "movie" | "tv";
  title?: string;
  posterUrl?: string | null;
  seasons?: TMDBTVSeason[];
  showPlayButton?: boolean;
}

const pillBase: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "6px 12px",
  borderRadius: 8,
  border: "1px solid rgba(255,255,255,0.1)",
  background: "rgba(0,0,0,0.5)",
  backdropFilter: "blur(8px)",
  WebkitBackdropFilter: "blur(8px)",
  color: "white",
  fontSize: 13,
  fontWeight: 500,
  cursor: "pointer",
  userSelect: "none",
  transition: "background 0.15s, border-color 0.15s",
  fontFamily: "inherit",
  outline: "none",
  whiteSpace: "nowrap",
};

const dropdownOverlay: React.CSSProperties = {
  position: "absolute",
  bottom: "100%",
  left: 0,
  marginBottom: 8,
  minWidth: 200,
  maxHeight: 240,
  overflowY: "auto",
  background: "rgba(15,15,20,0.95)",
  backdropFilter: "blur(16px)",
  WebkitBackdropFilter: "blur(16px)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 10,
  boxShadow: "0 12px 40px rgba(0,0,0,0.5)",
  zIndex: 60,
  padding: 4,
};

function DropdownItem({
  label,
  sublabel,
  isActive,
  onClick,
}: {
  label: string;
  sublabel?: string;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <Box
      onClick={onClick}
      style={{
        padding: "8px 12px",
        borderRadius: 6,
        cursor: "pointer",
        transition: "background 0.1s",
        background: isActive ? "rgba(124,58,237,0.2)" : "transparent",
        border: isActive ? "1px solid rgba(124,58,237,0.3)" : "1px solid transparent",
      }}
      onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
      onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = "transparent"; }}
    >
      <Text size="sm" fw={isActive ? 600 : 400} c={isActive ? "white" : "rgba(255,255,255,0.8)"}>
        {label}
      </Text>
      {sublabel && (
        <Text size="xs" c="dimmed" lineClamp={1}>
          {sublabel}
        </Text>
      )}
    </Box>
  );
}

export const StreamPlayer = forwardRef<StreamPlayerHandle, StreamPlayerProps>(function StreamPlayer({ tmdbId, kind, title, posterUrl, seasons, showPlayButton = true }: StreamPlayerProps, ref) {
  const config = getStreamingConfig();
  const [activeIndex, setActiveIndex] = useState(0);
  const [season, setSeason] = useState(
    seasons && seasons.length > 0
      ? seasons.find((s) => s.season_number > 0)?.season_number ?? 1
      : 1,
  );
  const [episode, setEpisode] = useState(1);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [allFailed, setAllFailed] = useState(false);
  const [showSeasonDropdown, setShowSeasonDropdown] = useState(false);
  const [showEpisodeDropdown, setShowEpisodeDropdown] = useState(false);
  const [showProviderDropdown, setShowProviderDropdown] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const controlsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { data: seasonDetail } = useTVSeasonEpisodes(
    kind === "tv" ? tmdbId : 0,
    kind === "tv" ? season : 0,
  );

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const fallbackRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loadingRef = useRef(false);

  const clearFallback = useCallback(() => {
    if (fallbackRef.current) {
      clearTimeout(fallbackRef.current);
      fallbackRef.current = null;
    }
  }, []);

  const tryProvider = useCallback((index: number) => {
    if (index >= config.providers.length) {
      setAllFailed(true);
      setLoading(false);
      return;
    }
    setAllFailed(false);
    setActiveIndex(index);
    setLoading(true);
    loadingRef.current = true;
    const p = config.providers[index];
    const src =
      kind === "movie"
        ? p.movieUrl(tmdbId)
        : p.tvUrl(tmdbId, season, episode);
    if (iframeRef.current) {
      iframeRef.current.src = src;
    }
    clearFallback();
    fallbackRef.current = setTimeout(() => {
      if (loadingRef.current) {
        tryProvider(index + 1);
      }
    }, FALLBACK_TIMEOUT);
  }, [config.providers, kind, tmdbId, season, episode, clearFallback]);

  const handleOpen = useCallback(() => {
    setActiveIndex(0);
    setAllFailed(false);
    setLoading(true);
    loadingRef.current = true;
    const p = config.providers[0];
    const src =
      kind === "movie"
        ? p.movieUrl(tmdbId)
        : p.tvUrl(tmdbId, season, episode);
    setOpen(true);
    Promise.resolve().then(() => {
      if (iframeRef.current) {
        iframeRef.current.src = src;
      }
      clearFallback();
      fallbackRef.current = setTimeout(() => {
        if (loadingRef.current) {
          tryProvider(1);
        }
      }, FALLBACK_TIMEOUT);
    });
  }, [config.providers, kind, tmdbId, season, episode, clearFallback, tryProvider]);

  const handleClose = useCallback(() => {
    setOpen(false);
    setLoading(true);
    setAllFailed(false);
    setActiveIndex(0);
    setShowSeasonDropdown(false);
    setShowEpisodeDropdown(false);
    setShowProviderDropdown(false);
    clearFallback();
    if (iframeRef.current) {
      iframeRef.current.src = "";
    }
  }, [clearFallback]);

  const handleIframeLoad = useCallback(() => {
    loadingRef.current = false;
    setLoading(false);
    setAllFailed(false);
    clearFallback();
  }, [clearFallback]);

  const handleSeasonChange = useCallback((newSeason: number) => {
    setSeason(newSeason);
    setEpisode(1);
    setShowSeasonDropdown(false);
    clearFallback();
    setAllFailed(false);
    tryProvider(activeIndex);
  }, [clearFallback, tryProvider, activeIndex]);

  const handleEpisodeChange = useCallback((newEpisode: number) => {
    setEpisode(newEpisode);
    setShowEpisodeDropdown(false);
    clearFallback();
    setAllFailed(false);
    tryProvider(activeIndex);
  }, [clearFallback, tryProvider, activeIndex]);

  const handleProviderChange = useCallback((index: number) => {
    setShowProviderDropdown(false);
    clearFallback();
    setAllFailed(false);
    tryProvider(index);
  }, [clearFallback, tryProvider]);

  const goToPrevEpisode = useCallback(() => {
    if (episode > 1) {
      handleEpisodeChange(episode - 1);
    }
  }, [episode, handleEpisodeChange]);

  const goToNextEpisode = useCallback(() => {
    const cs = seasons?.find((s) => s.season_number === season);
    const maxEp = cs?.episode_count ?? 12;
    if (episode < maxEp) {
      handleEpisodeChange(episode + 1);
    }
  }, [episode, season, seasons, handleEpisodeChange]);

  const resetControlsTimer = useCallback(() => {
    setShowControls(true);
    if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current);
    controlsTimerRef.current = setTimeout(() => setShowControls(false), 3000);
  }, []);

  useEffect(() => {
    if (!open) return;
    resetControlsTimer();
    return () => {
      if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current);
    };
  }, [open, episode, season, resetControlsTimer]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
      }
      if (kind !== "tv") return;
      if (e.key === "ArrowLeft") { e.preventDefault(); goToPrevEpisode(); }
      if (e.key === "ArrowRight") { e.preventDefault(); goToNextEpisode(); }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, handleClose, kind, goToPrevEpisode, goToNextEpisode]);

  useEffect(() => {
    return () => clearFallback();
  }, [clearFallback]);

  useImperativeHandle(ref, () => ({
    open: (seasonNum?: number, episodeNum?: number) => {
      if (seasonNum != null) setSeason(seasonNum);
      if (episodeNum != null) setEpisode(episodeNum);
      setActiveIndex(0);
      setAllFailed(false);
      setLoading(true);
      loadingRef.current = true;
      const p = config.providers[0];
      const src =
        kind === "movie"
          ? p.movieUrl(tmdbId)
          : p.tvUrl(tmdbId, seasonNum ?? season, episodeNum ?? episode);
      setOpen(true);
      Promise.resolve().then(() => {
        if (iframeRef.current) {
          iframeRef.current.src = src;
        }
        clearFallback();
        fallbackRef.current = setTimeout(() => {
          if (loadingRef.current) {
            tryProvider(1);
          }
        }, FALLBACK_TIMEOUT);
      });
    },
  }), [config.providers, kind, tmdbId, season, episode, clearFallback, tryProvider]);

  if (!config.enabled || config.providers.length === 0) return null;

  const currentProvider = config.providers[activeIndex] ?? config.providers[0];
  if (!currentProvider) return null;

  const src =
    kind === "movie"
      ? currentProvider.movieUrl(tmdbId)
      : currentProvider.tvUrl(tmdbId, season, episode);

  const currentSeason = seasons?.find((s) => s.season_number === season);
  const maxEpisode = currentSeason?.episode_count ?? 12;

  const seasonOptions = (seasons ?? [])
    .filter((s) => s.season_number > 0)
    .map((s) => ({
      value: s.season_number,
      label: s.name,
    }));

  const episodeItems = (seasonDetail?.episodes ?? Array.from({ length: maxEpisode }, (_, i) => ({
    episode_number: i + 1,
    name: `Episode ${i + 1}`,
    overview: "",
    still_path: null as string | null,
    runtime: null as number | null,
    vote_average: 0,
    air_date: null as string | null,
  })));

  const currentEpisodeInfo = episodeItems.find((ep) => ep.episode_number === episode);
  const currentEpisodeName = currentEpisodeInfo?.name ?? `Episode ${episode}`;

  const hasSeasonPicker = kind === "tv" && seasonOptions.length > 0;
  const hasMultipleProviders = config.providers.length > 1;

  const providerOptions = config.providers.map((p, i) => ({
    value: i,
    label: p.name,
  }));

  return (
    <>
      {showPlayButton && (
        <Box
          component="button"
          onClick={handleOpen}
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
          <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
            <path d="M8 5v14l11-7z" />
          </svg>
          Play
        </Box>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            key="modal-bg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleClose}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 9999,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(0,0,0,0.7)",
              backdropFilter: "blur(6px)",
              WebkitBackdropFilter: "blur(6px)",
            }}
          >
            <motion.div
              key="modal-card"
              initial={{ scale: 0.92, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 10, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              onMouseMove={resetControlsTimer}
              onMouseEnter={() => setShowControls(true)}
              style={{
                width: "min(92vw, 1200px)",
                borderRadius: 14,
                overflow: "hidden",
                boxShadow: "0 24px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.05)",
                background: "#000",
              }}
            >
              <Box
                style={{
                  position: "relative",
                  width: "100%",
                  aspectRatio: "16 / 9",
                  background: "#000",
                }}
              >
                {/* Blurred poster backdrop during loading */}
                {posterUrl && (
                  <Box
                    style={{
                      position: "absolute",
                      inset: 0,
                      backgroundImage: `url(${posterUrl})`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                      filter: "blur(40px) saturate(1.2)",
                      transform: "scale(1.1)",
                      opacity: loading ? 0.6 : 0,
                      transition: "opacity 0.5s",
                    }}
                  />
                )}

                {/* Dark overlay during loading */}
                <Box
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: loading
                      ? "linear-gradient(135deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.4) 100%)"
                      : "none",
                    transition: "background 0.4s",
                  }}
                />

                {/* Loading spinner / fallback message */}
                {loading && !allFailed && (
                  <Box
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      zIndex: 35,
                      gap: 16,
                    }}
                  >
                    <Box
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: "50%",
                        border: "2px solid rgba(255,255,255,0.06)",
                        borderTopColor: "#a855f7",
                        animation: "sp 0.7s linear infinite",
                      }}
                    />
                    <Text size="sm" c="dimmed" fw={500}>
                      Loading stream...
                    </Text>
                    <Text size="xs" c="dimmed">
                      {currentProvider.name}
                    </Text>
                    <style>{`@keyframes sp{to{transform:rotate(360deg)}}`}</style>
                  </Box>
                )}

                {allFailed && (
                  <Box
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      zIndex: 35,
                      gap: 16,
                    }}
                  >
                    <Text size="lg" fw={600} c="white">
                      All sources unavailable
                    </Text>
                    <Text size="sm" c="dimmed">
                      None of the streaming sources could be reached.
                    </Text>
                    <Box
                      component="button"
                      onClick={() => tryProvider(0)}
                      style={{
                        marginTop: 8,
                        padding: "8px 24px",
                        border: "1px solid rgba(255,255,255,0.15)",
                        borderRadius: 8,
                        background: "rgba(255,255,255,0.05)",
                        color: "white",
                        cursor: "pointer",
                        fontSize: 13,
                        fontWeight: 600,
                      }}
                    >
                      Retry
                    </Box>
                  </Box>
                )}

                {/* Iframe with native controls */}
                <iframe
                  ref={iframeRef}
                  src={src}
                  title={title || "Stream"}
                  allowFullScreen
                  allow="autoplay; fullscreen"
                  onLoad={handleIframeLoad}
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    border: "none",
                    opacity: loading || allFailed ? 0 : 1,
                    transition: "opacity 0.4s",
                  }}
                />

                {/* Top-right close button */}
                <motion.div
                  animate={{ opacity: showControls ? 1 : 0 }}
                  transition={{ duration: 0.3 }}
                  style={{ position: "absolute", top: 10, right: 10, zIndex: 50 }}
                >
                  <Box
                    onClick={handleClose}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      background: "rgba(0,0,0,0.5)",
                      backdropFilter: "blur(8px)",
                      WebkitBackdropFilter: "blur(8px)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      color: "rgba(255,255,255,0.9)",
                      transition: "background 0.15s",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(0,0,0,0.7)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(0,0,0,0.5)"; }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                  </Box>
                </motion.div>

                {/* ─── Bottom Controls Bar ─── */}
                <motion.div
                  animate={{ opacity: showControls ? 1 : 0, y: showControls ? 0 : 20 }}
                  transition={{ duration: 0.3 }}
                  style={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    zIndex: 50,
                    background: "linear-gradient(transparent, rgba(0,0,0,0.85))",
                    padding: "32px 16px 14px",
                    pointerEvents: showControls ? "auto" : "none",
                  }}
                >
                  <Box maw={1200} mx="auto">
                    {/* Episode title */}
                    {kind === "tv" && hasSeasonPicker && (
                      <Text
                        size="sm"
                        fw={600}
                        c="white"
                        mb={8}
                        style={{ textShadow: "0 1px 4px rgba(0,0,0,0.6)" }}
                      >
                        S{season} · E{episode} — {currentEpisodeName}
                      </Text>
                    )}

                    {/* Controls row */}
                    <Group gap="xs" wrap="wrap">
                      {/* Season picker pill */}
                      {hasSeasonPicker && (
                        <Box style={{ position: "relative" }}>
                          <Box
                            component="button"
                            onClick={(e) => { e.stopPropagation(); setShowSeasonDropdown((v) => !v); setShowEpisodeDropdown(false); setShowProviderDropdown(false); }}
                            style={{
                              ...pillBase,
                              borderColor: showSeasonDropdown ? "rgba(124,58,237,0.4)" : "rgba(255,255,255,0.1)",
                              background: showSeasonDropdown ? "rgba(124,58,237,0.15)" : "rgba(0,0,0,0.5)",
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(124,58,237,0.4)"; e.currentTarget.style.background = "rgba(124,58,237,0.1)"; }}
                            onMouseLeave={(e) => { if (!showSeasonDropdown) { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; e.currentTarget.style.background = "rgba(0,0,0,0.5)"; } }}
                          >
                            S{season}
                            <ChevronDown size={12} />
                          </Box>
                          <AnimatePresence>
                            {showSeasonDropdown && (
                              <motion.div
                                initial={{ opacity: 0, y: -8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{ duration: 0.15 }}
                                style={dropdownOverlay}
                                onClick={(e) => e.stopPropagation()}
                              >
                                {seasonOptions.map((opt) => (
                                  <DropdownItem
                                    key={opt.value}
                                    label={`Season ${opt.value}`}
                                    isActive={season === opt.value}
                                    onClick={() => handleSeasonChange(opt.value)}
                                  />
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </Box>
                      )}

                      {/* Episode picker pill */}
                      {hasSeasonPicker && (
                        <Box style={{ position: "relative" }}>
                          <Box
                            component="button"
                            onClick={(e) => { e.stopPropagation(); setShowEpisodeDropdown((v) => !v); setShowSeasonDropdown(false); setShowProviderDropdown(false); }}
                            style={{
                              ...pillBase,
                              borderColor: showEpisodeDropdown ? "rgba(124,58,237,0.4)" : "rgba(255,255,255,0.1)",
                              background: showEpisodeDropdown ? "rgba(124,58,237,0.15)" : "rgba(0,0,0,0.5)",
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(124,58,237,0.4)"; e.currentTarget.style.background = "rgba(124,58,237,0.1)"; }}
                            onMouseLeave={(e) => { if (!showEpisodeDropdown) { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; e.currentTarget.style.background = "rgba(0,0,0,0.5)"; } }}
                          >
                            E{episode}
                            <ChevronDown size={12} />
                          </Box>
                          <AnimatePresence>
                            {showEpisodeDropdown && (
                              <motion.div
                                initial={{ opacity: 0, y: -8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{ duration: 0.15 }}
                                style={{
                                  ...dropdownOverlay,
                                  minWidth: 280,
                                  maxHeight: 300,
                                }}
                                onClick={(e) => e.stopPropagation()}
                              >
                                {episodeItems.map((ep) => (
                                  <DropdownItem
                                    key={ep.episode_number}
                                    label={`E${ep.episode_number} — ${ep.name}`}
                                    sublabel={ep.overview ? `${ep.overview.slice(0, 80)}${ep.overview.length > 80 ? "..." : ""}` : undefined}
                                    isActive={episode === ep.episode_number}
                                    onClick={() => handleEpisodeChange(ep.episode_number)}
                                  />
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </Box>
                      )}

                      {/* Prev / Next episode arrows */}
                      {hasSeasonPicker && (
                        <Group gap={2}>
                          <Box
                            component="button"
                            onClick={(e) => { e.stopPropagation(); goToPrevEpisode(); }}
                            style={{
                              ...pillBase,
                              padding: "6px 8px",
                              opacity: episode <= 1 ? 0.35 : 1,
                              cursor: episode <= 1 ? "not-allowed" : "pointer",
                            }}
                            disabled={episode <= 1}
                          >
                            <ChevronLeft size={16} />
                          </Box>
                          <Box
                            component="button"
                            onClick={(e) => { e.stopPropagation(); goToNextEpisode(); }}
                            style={{
                              ...pillBase,
                              padding: "6px 8px",
                              opacity: episode >= maxEpisode ? 0.35 : 1,
                              cursor: episode >= maxEpisode ? "not-allowed" : "pointer",
                            }}
                            disabled={episode >= maxEpisode}
                          >
                            <ChevronRight size={16} />
                          </Box>
                        </Group>
                      )}

                      {/* Provider picker */}
                      {hasMultipleProviders && (
                        <Box style={{ position: "relative", marginLeft: "auto" }}>
                          <Box
                            component="button"
                            onClick={(e) => { e.stopPropagation(); setShowProviderDropdown((v) => !v); setShowSeasonDropdown(false); setShowEpisodeDropdown(false); }}
                            style={{
                              ...pillBase,
                              borderColor: showProviderDropdown ? "rgba(124,58,237,0.4)" : "rgba(255,255,255,0.1)",
                              background: showProviderDropdown ? "rgba(124,58,237,0.15)" : "rgba(0,0,0,0.5)",
                              fontSize: 12,
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(124,58,237,0.4)"; e.currentTarget.style.background = "rgba(124,58,237,0.1)"; }}
                            onMouseLeave={(e) => { if (!showProviderDropdown) { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; e.currentTarget.style.background = "rgba(0,0,0,0.5)"; } }}
                          >
                            {currentProvider.name}
                            <ChevronDown size={12} />
                          </Box>
                          <AnimatePresence>
                            {showProviderDropdown && (
                              <motion.div
                                initial={{ opacity: 0, y: -8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{ duration: 0.15 }}
                                style={dropdownOverlay}
                                onClick={(e) => e.stopPropagation()}
                              >
                                {providerOptions.map((opt) => (
                                  <DropdownItem
                                    key={opt.value}
                                    label={opt.label}
                                    isActive={activeIndex === opt.value}
                                    onClick={() => handleProviderChange(opt.value)}
                                  />
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </Box>
                      )}
                    </Group>
                  </Box>
                </motion.div>

                {/* Centered play/pause overlay on click */}
              </Box>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
});
