"use client";

import { useState, useRef, useEffect } from "react";
import {
  Box,
  Text,
} from "@mantine/core";
import { motion, AnimatePresence } from "framer-motion";
import { getStreamingConfig } from "@/lib/streaming/config";
import type { TMDBTVSeason } from "@/lib/tmdb/types";

interface StreamPlayerProps {
  tmdbId: number;
  kind: "movie" | "tv";
  title?: string;
  posterUrl?: string | null;
  seasons?: TMDBTVSeason[];
}

export function StreamPlayer({ tmdbId, kind, title, posterUrl, seasons }: StreamPlayerProps) {
  const config = getStreamingConfig();
  const [activeIndex] = useState(0);
  const [season, setSeason] = useState(
    seasons && seasons.length > 0
      ? seasons.find((s) => s.season_number > 0)?.season_number ?? 1
      : 1,
  );
  const [episode, setEpisode] = useState(1);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const iframeRef = useRef<HTMLIFrameElement>(null);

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
  }, [open]);

  useEffect(() => {
    if (open) {
      setLoading(true);
    }
  }, [tmdbId, season, episode, kind, open]);

  function handleOpen() {
    setOpen(true);
  }

  function handleClose() {
    setOpen(false);
    setLoading(true);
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
      {/* Play button */}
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

                {/* Loading spinner */}
                {loading && (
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
                    <style>{`@keyframes sp{to{transform:rotate(360deg)}}`}</style>
                  </Box>
                )}

                {/* Iframe with native controls */}
                <iframe
                  ref={iframeRef}
                  src={src}
                  title={title || "Stream"}
                  allowFullScreen
                  allow="autoplay; fullscreen"
                  onLoad={() => setLoading(false)}
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    border: "none",
                    opacity: loading ? 0 : 1,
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

                {/* Season/Episode picker — top-left */}
                {hasSeasonPicker && (
                  <Box
                    style={{
                      position: "absolute",
                      top: 10,
                      left: 10,
                      zIndex: 50,
                      display: "flex",
                      gap: 6,
                    }}
                  >
                    <Box
                      component="select"
                      value={String(season)}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                        const v = Number(e.target.value);
                        setSeason(v);
                        setEpisode(1);
                        switchSource(provider.tvUrl(tmdbId, v, 1));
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
                        switchSource(provider.tvUrl(tmdbId, season, v));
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
                  </Box>
                )}
              </Box>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
