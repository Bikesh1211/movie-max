"use client";

import { useState, useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from "react";
import {
  Box,
  Text,
} from "@mantine/core";
import { motion, AnimatePresence } from "framer-motion";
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

  const handleProviderChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    const idx = Number(e.target.value);
    clearFallback();
    setAllFailed(false);
    tryProvider(idx);
  }, [clearFallback, tryProvider]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, handleClose]);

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
      value: String(s.season_number),
      label: `S${s.season_number}`,
    }));

  const episodeOptions = (seasonDetail?.episodes ?? Array.from({ length: maxEpisode }, (_, i) => ({ episode_number: i + 1, name: `Ep ${i + 1}` })))
    .map((ep) => ({
      value: String(ep.episode_number),
      label: `Ep ${ep.episode_number} — ${ep.name}`,
    }));

  const hasSeasonPicker = kind === "tv" && seasonOptions.length > 0;
  const hasMultipleProviders = config.providers.length > 1;

  const providerOptions = config.providers.map((p, i) => ({
    value: String(i),
    label: p.name,
  }));

  return (
    <>
      {/* Play button */}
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

      {/* Modal overlay */}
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
                <Box
                  onClick={handleClose}
                  style={{
                    position: "absolute",
                    top: 10,
                    right: 10,
                    zIndex: 50,
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    background: "rgba(0,0,0,0.5)",
                    backdropFilter: "blur(8px)",
                    WebkitBackdropFilter: "blur(8px)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    color: "rgba(255,255,255,0.8)",
                    transition: "background 0.15s",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(0,0,0,0.7)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(0,0,0,0.5)"; }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </Box>

                {/* Provider + Season/Episode pickers — top-left */}
                <Box
                  style={{
                    position: "absolute",
                    top: 10,
                    left: 10,
                    zIndex: 50,
                    display: "flex",
                    gap: 6,
                    flexWrap: "wrap",
                  }}
                >
                  {hasMultipleProviders && (
                    <Box
                      component="select"
                      value={String(activeIndex)}
                      onChange={handleProviderChange}
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        background: "rgba(0,0,0,0.5)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: 6,
                        color: "white",
                        fontSize: 11,
                        padding: "3px 8px",
                        cursor: "pointer",
                        outline: "none",
                        backdropFilter: "blur(8px)",
                        WebkitBackdropFilter: "blur(8px)",
                      }}
                    >
                      {providerOptions.map((o) => (
                        <option key={o.value} value={o.value} style={{ background: "#111" }}>
                          {o.label}
                        </option>
                      ))}
                    </Box>
                  )}
                  {hasSeasonPicker && (
                    <>
                      <Box
                        component="select"
                        value={String(season)}
                        onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                          const v = Number(e.target.value);
                          setSeason(v);
                          setEpisode(1);
                          clearFallback();
                          setAllFailed(false);
                          tryProvider(activeIndex);
                        }}
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          background: "rgba(0,0,0,0.5)",
                          border: "1px solid rgba(255,255,255,0.1)",
                          borderRadius: 6,
                          color: "white",
                          fontSize: 11,
                          padding: "3px 8px",
                          cursor: "pointer",
                          outline: "none",
                          backdropFilter: "blur(8px)",
                          WebkitBackdropFilter: "blur(8px)",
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
                          clearFallback();
                          setAllFailed(false);
                          tryProvider(activeIndex);
                        }}
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          background: "rgba(0,0,0,0.5)",
                          border: "1px solid rgba(255,255,255,0.1)",
                          borderRadius: 6,
                          color: "white",
                          fontSize: 11,
                          padding: "3px 8px",
                          cursor: "pointer",
                          outline: "none",
                          backdropFilter: "blur(8px)",
                          WebkitBackdropFilter: "blur(8px)",
                        }}
                      >
                        {episodeOptions.map((o) => (
                          <option key={o.value} value={o.value} style={{ background: "#111" }}>
                            {o.label}
                          </option>
                        ))}
                      </Box>
                    </>
                  )}
                </Box>
              </Box>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
});
