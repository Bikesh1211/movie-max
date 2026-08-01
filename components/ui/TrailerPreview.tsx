"use client";

import { Box } from "@mantine/core";
import { useEffect, useRef, useState } from "react";
import { loadYouTubeAPI } from "@/lib/youtube/player";

/** YT.PlayerState, which isn't in the typings we ship. */
const ENDED = 0;
const PLAYING = 1;

interface TrailerPreviewProps {
  trailerKey: string;
  muted: boolean;
  /** Cards loop their preview; billboards play once and hand back. */
  loop?: boolean;
  /** Fired when playback ends or fails, so the caller can restore artwork. */
  onFinished?: () => void;
  className?: string;
}

/**
 * A chrome-less trailer that fades in over artwork.
 *
 * It stays fully transparent until YouTube reports it is actually
 * playing. A preview that reveals itself on mount shows a black rectangle
 * whenever the embed is slow, blocked or region-locked — worse than
 * simply leaving the artwork alone, which is what happens here instead.
 *
 * The frame is overscanned so YouTube's own title and watermark fall
 * outside the crop: this has to read as a preview, not as an embed.
 */
export function TrailerPreview({
  trailerKey,
  muted,
  loop = true,
  onFinished,
  className,
}: TrailerPreviewProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YT.Player | null>(null);
  const [playing, setPlaying] = useState(false);

  // Kept in a ref so changing the callback doesn't tear down the player.
  const finishedRef = useRef(onFinished);
  useEffect(() => {
    finishedRef.current = onFinished;
  });

  // Callers key this component by `trailerKey`, so a different trailer
  // arrives as a fresh mount rather than as a reset of this one.
  useEffect(() => {
    let cancelled = false;

    void loadYouTubeAPI()
      .then(() => {
        const mount = mountRef.current;
        if (cancelled || !mount) return;

        playerRef.current = new window.YT.Player(mount, {
          videoId: trailerKey,
          playerVars: {
            autoplay: 1,
            // Every piece of YouTube's own UI, off. What survives is
            // cropped out by the overscan in CSS.
            cc_load_policy: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            ...(loop ? { loop: 1 as const, playlist: trailerKey } : {}),
          },
          events: {
            onReady: (event) => {
              event.target.mute();
              event.target.playVideo();
            },
            onStateChange: (event) => {
              const state = event.target.getPlayerState();
              if (state === PLAYING) setPlaying(true);
              if (state === ENDED && !loop) finishedRef.current?.();
            },
            onError: () => finishedRef.current?.(),
          },
        });
      })
      .catch(() => finishedRef.current?.());

    return () => {
      cancelled = true;
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, [trailerKey, loop]);

  useEffect(() => {
    const player = playerRef.current;
    if (!player || !playing) return;
    if (muted) player.mute();
    else player.unMute();
  }, [muted, playing]);

  return (
    /*
     * `inert` rather than just `aria-hidden`: the YouTube API builds its
     * own iframe, so any tabIndex we set on our markup is lost, and a
     * decorative background video must not be a tab stop.
     */
    <Box
      aria-hidden
      inert
      className={className ? `cine-trailer ${className}` : "cine-trailer"}
      data-playing={playing || undefined}
    >
      <div ref={mountRef} />
    </Box>
  );
}
