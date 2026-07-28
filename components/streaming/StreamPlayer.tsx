"use client";

import {
  useState,
  useRef,
  useCallback,
  useEffect,
  forwardRef,
  useImperativeHandle,
  type ReactNode,
} from "react";
import { ActionIcon, Box, Button, Group, Menu, Text } from "@mantine/core";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ListVideo,
  Maximize,
  Minimize,
  SkipBack,
  SkipForward,
  X,
} from "lucide-react";
import { getStreamingConfig } from "@/lib/streaming/config";
import { useWatchSession, type WatchSessionMedia } from "@/hooks/useWatchSession";
import { PlayerSurfaceProvider } from "@/components/streaming/PlayerSurface";

export interface StreamPlayerHandle {
  open: () => void;
}

const FALLBACK_TIMEOUT = 8_000;
/** Controls fade out after this long without pointer movement. */
const IDLE_TIMEOUT = 3_000;

interface StreamPlayerProps {
  tmdbId: number;
  kind: "movie" | "tv";
  title?: string;
  /** Second line in the player header — "S2:E4 · Episode Title". */
  subtitle?: string;
  posterUrl?: string | null;
  season?: number;
  episode?: number;
  showPlayButton?: boolean;
  onNextEpisode?: () => void;
  onPrevEpisode?: () => void;
  /** Rendered in the in-player episode drawer. */
  episodePicker?: ReactNode;
  /**
   * Metadata for Continue Watching. Omit it — as watch parties do — and
   * the session simply isn't recorded.
   */
  watchSession?: WatchSessionMedia | null;
}

/**
 * Full-viewport playback.
 *
 * Opening covers the whole screen and asks the browser for real
 * fullscreen. That request needs a user gesture, so it's attempted but
 * never depended on — the overlay already fills the viewport, and the
 * fullscreen button lets the viewer retry whenever they want.
 *
 * The stream itself is a third-party iframe with no playback API, so
 * this owns the chrome around the video, not the video's own controls.
 */
export const StreamPlayer = forwardRef<StreamPlayerHandle, StreamPlayerProps>(
  function StreamPlayer(
    {
      tmdbId,
      kind,
      title,
      subtitle,
      posterUrl,
      season = 1,
      episode = 1,
      showPlayButton = true,
      onNextEpisode,
      onPrevEpisode,
      episodePicker,
      watchSession = null,
    }: StreamPlayerProps,
    ref,
  ) {
    const config = getStreamingConfig();
    const [activeIndex, setActiveIndex] = useState(0);
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [allFailed, setAllFailed] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [chromeVisible, setChromeVisible] = useState(true);
    const [episodesOpen, setEpisodesOpen] = useState(false);
    const [sourceMenuOpen, setSourceMenuOpen] = useState(false);

    const iframeRef = useRef<HTMLIFrameElement>(null);
    const shellRef = useRef<HTMLDivElement | null>(null);
    const [surface, setSurface] = useState<HTMLDivElement | null>(null);
    const fallbackRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const idleRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const loadingRef = useRef(false);

    const clearFallback = useCallback(() => {
      if (fallbackRef.current) {
        clearTimeout(fallbackRef.current);
        fallbackRef.current = null;
      }
    }, []);

    const buildSrc = useCallback(
      (index: number, s?: number, e?: number) => {
        const provider = config.providers[index];
        if (!provider) return "";
        return kind === "movie"
          ? provider.movieUrl(tmdbId)
          : provider.tvUrl(tmdbId, s ?? season, e ?? episode);
      },
      [config.providers, kind, tmdbId, season, episode],
    );

    // The fallback chain is recursive; the ref lets each attempt schedule
    // the next without the callback referring to itself before it exists.
    const tryProviderRef = useRef<(index: number, s?: number, e?: number) => void>(
      () => {},
    );

    const tryProvider = useCallback(
      (index: number, s?: number, e?: number) => {
        if (index >= config.providers.length) {
          setAllFailed(true);
          setLoading(false);
          return;
        }
        setAllFailed(false);
        setActiveIndex(index);
        setLoading(true);
        loadingRef.current = true;
        if (iframeRef.current) iframeRef.current.src = buildSrc(index, s, e);
        clearFallback();
        fallbackRef.current = setTimeout(() => {
          // Carry the episode through, or the fallback provider would
          // silently drop back to episode 1.
          if (loadingRef.current) tryProviderRef.current(index + 1, s, e);
        }, FALLBACK_TIMEOUT);
      },
      [config.providers.length, buildSrc, clearFallback],
    );

    useEffect(() => {
      tryProviderRef.current = tryProvider;
    });

    /**
     * Fullscreen can only be requested from a user gesture and isn't
     * available on iOS Safari for arbitrary elements, so a rejection is
     * expected rather than exceptional.
     */
    const requestFullscreen = useCallback(async () => {
      const element = shellRef.current;
      if (!element || document.fullscreenElement) return;
      try {
        await element.requestFullscreen({ navigationUI: "hide" });
      } catch {
        // The viewport-filling overlay is already the fallback.
      }
    }, []);

    const exitFullscreen = useCallback(async () => {
      if (!document.fullscreenElement) return;
      try {
        await document.exitFullscreen();
      } catch {
        // Nothing to recover from — the overlay closes regardless.
      }
    }, []);

    const startPlayback = useCallback(() => {
      setActiveIndex(0);
      setAllFailed(false);
      setLoading(true);
      setChromeVisible(true);
      setEpisodesOpen(false);
      setSourceMenuOpen(false);
      loadingRef.current = true;
      const src = buildSrc(0);
      setOpen(true);
      void requestFullscreen();
      Promise.resolve().then(() => {
        if (iframeRef.current) iframeRef.current.src = src;
        clearFallback();
        fallbackRef.current = setTimeout(() => {
          if (loadingRef.current) tryProvider(1);
        }, FALLBACK_TIMEOUT);
      });
    }, [buildSrc, clearFallback, tryProvider, requestFullscreen]);

    const handleClose = useCallback(() => {
      void exitFullscreen();
      setOpen(false);
      setLoading(true);
      setAllFailed(false);
      setActiveIndex(0);
      setEpisodesOpen(false);
      setSourceMenuOpen(false);
      clearFallback();
      if (iframeRef.current) iframeRef.current.src = "";
    }, [clearFallback, exitFullscreen]);

    const toggleFullscreen = useCallback(() => {
      if (document.fullscreenElement) void exitFullscreen();
      else void requestFullscreen();
    }, [exitFullscreen, requestFullscreen]);

    const handleIframeLoad = useCallback(() => {
      loadingRef.current = false;
      setLoading(false);
      setAllFailed(false);
      clearFallback();
    }, [clearFallback]);

    useImperativeHandle(ref, () => ({ open: startPlayback }), [startPlayback]);

    useWatchSession(open, watchSession);

    /**
     * Swap the stream when the episode changes mid-playback — picking a
     * new episode from the drawer or the skip buttons only moves page
     * state, so the iframe has to be pointed at the new source here.
     */
    // Read inside the episode effect below without making it a dependency.
    const activeIndexRef = useRef(activeIndex);
    useEffect(() => {
      activeIndexRef.current = activeIndex;
    });

    const loadedEpisode = useRef<string | null>(null);
    useEffect(() => {
      const key = `${season}:${episode}`;
      if (!open) {
        loadedEpisode.current = null;
        return;
      }
      if (loadedEpisode.current === null) {
        // The open path already set the initial source.
        loadedEpisode.current = key;
        return;
      }
      if (loadedEpisode.current === key) return;
      loadedEpisode.current = key;

      // Deliberately keyed on the episode alone. Including the provider
      // index would make a manual source switch reload twice — once from
      // `tryProvider`, then again from this effect.
      tryProviderRef.current(activeIndexRef.current, season, episode);
    }, [open, season, episode]);

    // Track fullscreen changes from anywhere, including the browser's own UI.
    useEffect(() => {
      const sync = () => setIsFullscreen(!!document.fullscreenElement);
      document.addEventListener("fullscreenchange", sync);
      return () => document.removeEventListener("fullscreenchange", sync);
    }, []);

    // The page behind must not scroll while playback covers it.
    useEffect(() => {
      if (!open) return;
      const previous = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = previous;
      };
    }, [open]);

    // Chrome hides while the pointer is still, and returns on any input.
    useEffect(() => {
      if (!open) return;

      const wake = () => {
        setChromeVisible(true);
        if (idleRef.current) clearTimeout(idleRef.current);
        idleRef.current = setTimeout(() => setChromeVisible(false), IDLE_TIMEOUT);
      };

      wake();
      window.addEventListener("mousemove", wake);
      window.addEventListener("keydown", wake);
      window.addEventListener("touchstart", wake);
      return () => {
        window.removeEventListener("mousemove", wake);
        window.removeEventListener("keydown", wake);
        window.removeEventListener("touchstart", wake);
        if (idleRef.current) clearTimeout(idleRef.current);
      };
    }, [open]);

    useEffect(() => {
      if (!open) return;
      const handleKey = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          // Let the browser's own fullscreen exit handle the first Escape.
          if (document.fullscreenElement) return;
          event.preventDefault();
          if (episodesOpen) setEpisodesOpen(false);
          else handleClose();
          return;
        }
        if (event.key === "f" || event.key === "F") {
          event.preventDefault();
          toggleFullscreen();
          return;
        }
        if (kind !== "tv") return;
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          onPrevEpisode?.();
        }
        if (event.key === "ArrowRight") {
          event.preventDefault();
          onNextEpisode?.();
        }
      };
      window.addEventListener("keydown", handleKey);
      return () => window.removeEventListener("keydown", handleKey);
    }, [
      open,
      kind,
      onNextEpisode,
      onPrevEpisode,
      handleClose,
      toggleFullscreen,
      episodesOpen,
    ]);

    // An open menu or drawer pins the chrome — fading it out from under
    // the viewer mid-interaction is how the source switcher became
    // unreachable in the first place.
    const chromeShown = chromeVisible || sourceMenuOpen || episodesOpen;

    if (!config.enabled || config.providers.length === 0) return null;

    const currentProvider = config.providers[activeIndex] ?? config.providers[0];
    if (!currentProvider) return null;

    return (
      <>
        {showPlayButton && (
          <Button
            onClick={startPlayback}
            size="lg"
            radius="sm"
            styles={{ root: { background: "white", color: "#08080c", paddingInline: 30 } }}
          >
            Play
          </Button>
        )}

        <AnimatePresence>
          {open && (
            <motion.div
              ref={(node: HTMLDivElement | null) => {
                shellRef.current = node;
                setSurface(node);
              }}
              key="player"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              role="dialog"
              aria-modal="true"
              aria-label={`Playing ${title ?? "title"}`}
              style={{
                position: "fixed",
                inset: 0,
                zIndex: 10_000,
                background: "#000",
                cursor: chromeShown ? "default" : "none",
              }}
            >
              {posterUrl && loading && (
                <Box
                  aria-hidden
                  style={{
                    position: "absolute",
                    inset: 0,
                    backgroundImage: `url(${posterUrl})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    filter: "blur(48px) saturate(1.2)",
                    transform: "scale(1.15)",
                    opacity: 0.5,
                  }}
                />
              )}

              <iframe
                ref={iframeRef}
                src=""
                title={title || "Stream"}
                allowFullScreen
                allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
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

              {loading && !allFailed && (
                <Box
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 16,
                    zIndex: 5,
                  }}
                >
                  <Box
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: "50%",
                      border: "3px solid rgba(255,255,255,0.12)",
                      borderTopColor: "var(--cine-accent)",
                      animation: "cine-spin 0.8s linear infinite",
                    }}
                  />
                  <Text size="sm" c="gray.4" fw={500}>
                    Loading {currentProvider.name}…
                  </Text>
                  <style>{`@keyframes cine-spin{to{transform:rotate(360deg)}}`}</style>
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
                    gap: 12,
                    zIndex: 5,
                    padding: 24,
                    textAlign: "center",
                  }}
                >
                  <Text size="xl" fw={700} c="white">
                    All sources unavailable
                  </Text>
                  <Text size="sm" c="gray.5" maw={420}>
                    None of the streaming sources responded. They come and go — a
                    retry often works.
                  </Text>
                  <Button mt="md" variant="white" onClick={() => tryProvider(0)}>
                    Retry
                  </Button>
                </Box>
              )}

              {/* ── Top chrome ── */}
              <Box
                style={{
                  position: "absolute",
                  insetInline: 0,
                  top: 0,
                  zIndex: 20,
                  padding: "clamp(14px, 2.5vw, 28px)",
                  background:
                    "linear-gradient(to bottom, rgba(0,0,0,0.8), transparent)",
                  opacity: chromeShown ? 1 : 0,
                  pointerEvents: chromeShown ? "auto" : "none",
                  transition: "opacity 300ms ease",
                }}
              >
                {/*
                  * Three tracks with equal outer columns, so the source
                  * switcher sits at true centre regardless of how long
                  * the title runs.
                  */}
                <Box
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr auto 1fr",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <Group gap="md" wrap="nowrap" style={{ minWidth: 0 }}>
                    <ActionIcon
                      onClick={handleClose}
                      variant="subtle"
                      color="gray.0"
                      size={42}
                      radius="xl"
                      aria-label="Close player"
                    >
                      <ArrowLeft size={26} />
                    </ActionIcon>
                    <Box style={{ minWidth: 0 }}>
                      <Text c="white" fw={700} size="lg" lineClamp={1}>
                        {title}
                      </Text>
                      {subtitle && (
                        <Text c="gray.4" size="sm" lineClamp={1}>
                          {subtitle}
                        </Text>
                      )}
                    </Box>
                  </Group>

                  {config.providers.length > 1 ? (
                    <Menu
                      position="bottom"
                      width={200}
                      shadow="lg"
                      opened={sourceMenuOpen}
                      onChange={setSourceMenuOpen}
                      /*
                       * Rendered inline rather than portalled to
                       * document.body: a fullscreen element only paints
                       * its own subtree, so a portalled dropdown is
                       * invisible while the player is fullscreen.
                       */
                      withinPortal={false}
                      zIndex={40}
                    >
                      <Menu.Target>
                        <Button
                          variant="default"
                          radius="xl"
                          size="sm"
                          rightSection={<ChevronDown size={14} />}
                          aria-label={`Streaming source: ${currentProvider.name}`}
                          styles={{
                            root: {
                              background: "rgba(20,20,26,0.82)",
                              border: "1px solid rgba(255,255,255,0.18)",
                              color: "white",
                              backdropFilter: "blur(12px)",
                            },
                          }}
                        >
                          {currentProvider.name}
                        </Button>
                      </Menu.Target>
                      <Menu.Dropdown>
                        <Menu.Label>Streaming source</Menu.Label>
                        {config.providers.map((provider, index) => (
                          <Menu.Item
                            key={provider.name}
                            onClick={() => tryProvider(index)}
                            fw={index === activeIndex ? 700 : 400}
                            rightSection={
                              index === activeIndex ? <Check size={14} /> : undefined
                            }
                          >
                            {provider.name}
                          </Menu.Item>
                        ))}
                      </Menu.Dropdown>
                    </Menu>
                  ) : (
                    <span />
                  )}

                  <Box style={{ justifySelf: "end" }}>
                    <ActionIcon
                      onClick={handleClose}
                      variant="subtle"
                      color="gray.0"
                      size={42}
                      radius="xl"
                      aria-label="Close player"
                      visibleFrom="sm"
                    >
                      <X size={24} />
                    </ActionIcon>
                  </Box>
                </Box>
              </Box>

              {/* ── Bottom chrome ── */}
              <Box
                style={{
                  position: "absolute",
                  insetInline: 0,
                  bottom: 0,
                  zIndex: 20,
                  padding: "clamp(14px, 2.5vw, 28px)",
                  background: "linear-gradient(to top, rgba(0,0,0,0.8), transparent)",
                  opacity: chromeShown ? 1 : 0,
                  pointerEvents: chromeShown ? "auto" : "none",
                  transition: "opacity 300ms ease",
                }}
              >
                <Group justify="space-between" wrap="nowrap" gap="sm">
                  <Group gap="xs" wrap="nowrap">
                    {kind === "tv" && onPrevEpisode && (
                      <ControlButton label="Previous episode" onClick={onPrevEpisode}>
                        <SkipBack size={20} />
                      </ControlButton>
                    )}
                    {kind === "tv" && onNextEpisode && (
                      <ControlButton label="Next episode" onClick={onNextEpisode}>
                        <SkipForward size={20} />
                      </ControlButton>
                    )}
                    {kind === "tv" && episodePicker && (
                      <Button
                        onClick={() => setEpisodesOpen((value) => !value)}
                        variant="subtle"
                        color="gray.0"
                        radius="xl"
                        leftSection={<ListVideo size={18} />}
                        aria-expanded={episodesOpen}
                      >
                        Episodes
                      </Button>
                    )}
                  </Group>

                  <Group gap="xs" wrap="nowrap">
                    <ControlButton
                      label={isFullscreen ? "Exit fullscreen (f)" : "Fullscreen (f)"}
                      onClick={toggleFullscreen}
                    >
                      {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
                    </ControlButton>
                  </Group>
                </Group>
              </Box>

              {/* ── Episode drawer ── */}
              <AnimatePresence>
                {episodesOpen && episodePicker && (
                  <motion.div
                    key="episodes"
                    initial={{ x: "100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "100%" }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    style={{
                      position: "absolute",
                      top: 0,
                      right: 0,
                      bottom: 0,
                      width: "min(560px, 100%)",
                      zIndex: 30,
                      background: "rgba(12,12,16,0.97)",
                      backdropFilter: "blur(24px)",
                      borderLeft: "1px solid rgba(255,255,255,0.08)",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <Group
                      justify="space-between"
                      p="md"
                      style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}
                    >
                      <Text fw={700} size="lg" c="white">
                        Episodes
                      </Text>
                      <ActionIcon
                        onClick={() => setEpisodesOpen(false)}
                        variant="subtle"
                        color="gray.0"
                        radius="xl"
                        aria-label="Close episode list"
                      >
                        <X size={20} />
                      </ActionIcon>
                    </Group>
                    <Box style={{ flex: 1, overflowY: "auto", padding: "16px" }}>
                      <PlayerSurfaceProvider value={surface}>
                        {episodePicker}
                      </PlayerSurfaceProvider>
                    </Box>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </>
    );
  },
);

function ControlButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <ActionIcon
      onClick={onClick}
      variant="subtle"
      color="gray.0"
      size={42}
      radius="xl"
      aria-label={label}
    >
      {children}
    </ActionIcon>
  );
}
