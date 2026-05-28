"use client";

import { useEffect, useRef, useCallback } from "react";
import { ActionIcon, Box } from "@mantine/core";
import { Volume2, VolumeX } from "lucide-react";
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
  const { ref, isInView } = useInViewport<HTMLDivElement>({ threshold: 0.3, once: false });

  useEffect(() => {
    if (!iframeRef.current) return;
    if (isInView) {
      iframeRef.current.src = `https://www.youtube.com/embed/${videoKey}?autoplay=1&mute=1&enablejsapi=1&playsinline=1&rel=0&controls=0`;
    } else {
      iframeRef.current.src = "";
    }
  }, [isInView, videoKey]);

  return (
    <Box ref={ref} style={{ position: "relative", aspectRatio, overflow: "hidden", borderRadius: 8, background: "#000" }}>
      <iframe
        ref={iframeRef}
        title="YouTube trailer"
        allow="autoplay; encrypted-media; fullscreen"
        style={{ width: "100%", height: "100%", border: 0 }}
      />
    </Box>
  );
}

function Html5Player({ src, poster, aspectRatio = "9 / 16" }: Html5PlayerProps) {
  const posterUrl = poster ?? undefined;
  const videoRef = useRef<HTMLVideoElement>(null);
  const { ref, isInView } = useInViewport<HTMLDivElement>({ threshold: 0.3 });

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isInView) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [isInView]);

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
      <ActionIcon
        variant="filled"
        size="sm"
        style={{ position: "absolute", top: 8, right: 8, background: "rgba(0,0,0,0.6)", zIndex: 2 }}
        onClick={toggleMute}
      >
        <VolumeX size={14} />
      </ActionIcon>
    </Box>
  );
}
