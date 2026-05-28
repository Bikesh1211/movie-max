"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { ActionIcon, Box, Image } from "@mantine/core";
import { Volume2, VolumeX, Play } from "lucide-react";
import { useInViewport } from "@/hooks/useInViewport";

interface YouTubePlayerProps {
  videoKey: string;
  aspectRatio?: string;
}

interface Html5PlayerProps {
  src: string;
  poster?: string | null;
  aspectRatio?: string;
}

type VideoPlayerProps =
  | ({ type: "youtube" } & YouTubePlayerProps)
  | ({ type: "html5" } & Html5PlayerProps);

export function VideoPlayer(props: VideoPlayerProps) {
  if (props.type === "youtube") {
    return <YouTubePlayer videoKey={props.videoKey} aspectRatio={props.aspectRatio} />;
  }
  return <Html5Player src={props.src} poster={props.poster} aspectRatio={props.aspectRatio} />;
}

function YouTubePlayer({ videoKey, aspectRatio = "16 / 9" }: YouTubePlayerProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [shouldPlay, setShouldPlay] = useState(false);
  const { ref, isInView } = useInViewport<HTMLDivElement>({
    threshold: 0,
    rootMargin: "-40% 0px -40% 0px",
  });

  useEffect(() => {
    if (isInView && !shouldPlay) {
      setShouldPlay(true);
    } else if (!isInView && shouldPlay) {
      setShouldPlay(false);
    }
  }, [isInView, shouldPlay]);

  const handleManualPlay = useCallback(() => {
    setShouldPlay(true);
  }, []);

  return (
    <Box
      ref={ref}
      style={{
        position: "relative",
        aspectRatio,
        overflow: "hidden",
        borderRadius: 8,
        background: "#000",
        cursor: "pointer",
      }}
      onClick={shouldPlay ? undefined : handleManualPlay}
    >
      {shouldPlay ? (
        <iframe
          ref={iframeRef}
          src={`https://www.youtube.com/embed/${videoKey}?autoplay=1&mute=1&controls=0&modestbranding=1&rel=0&iv_load_policy=3&fs=0&playsinline=1&loop=1&playlist=${videoKey}`}
          title="Trailer"
          allow="autoplay; encrypted-media; fullscreen"
          style={{ width: "100%", height: "100%", border: 0, pointerEvents: "none" }}
        />
      ) : (
        <>
          <Image
            src={`https://img.youtube.com/vi/${videoKey}/hqdefault.jpg`}
            alt="Play trailer"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <Box
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(0,0,0,0.3)",
            }}
          >
            <Box
              style={{
                width: 56,
                height: 56,
                borderRadius: "50%",
                background: "rgba(124,58,237,0.9)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Play size={24} color="white" fill="white" />
            </Box>
          </Box>
        </>
      )}
    </Box>
  );
}

function Html5Player({ src, poster, aspectRatio = "9 / 16" }: Html5PlayerProps) {
  const posterUrl = poster ?? undefined;
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasPlayed, setHasPlayed] = useState(false);
  const { ref, isInView } = useInViewport<HTMLDivElement>({
    threshold: 0,
    rootMargin: "-40% 0px -40% 0px",
  });

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isInView && !hasPlayed) {
      setHasPlayed(true);
      video.play().catch(() => {});
    } else if (!isInView && hasPlayed) {
      video.pause();
      setHasPlayed(false);
    }
  }, [isInView, hasPlayed]);

  const toggleMute = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
    }
  }, []);

  return (
    <Box ref={ref} style={{ position: "relative", aspectRatio, overflow: "hidden", borderRadius: 8, background: "#000" }}>
      <video
        ref={videoRef}
        src={src}
        poster={posterUrl}
        muted
        loop
        playsInline
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      {hasPlayed && (
        <ActionIcon
          variant="filled"
          size="sm"
          style={{ position: "absolute", top: 8, right: 8, background: "rgba(0,0,0,0.6)", zIndex: 2 }}
          onClick={toggleMute}
        >
          <VolumeX size={14} />
        </ActionIcon>
      )}
    </Box>
  );
}
