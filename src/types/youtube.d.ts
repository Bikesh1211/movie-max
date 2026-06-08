declare namespace YT {
  interface PlayerVars {
    autoplay?: 0 | 1;
    mute?: 0 | 1;
    controls?: 0 | 1;
    modestbranding?: 0 | 1;
    rel?: 0 | 1;
    iv_load_policy?: 0 | 3;
    fs?: 0 | 1;
    playsinline?: 0 | 1;
    loop?: 0 | 1;
    playlist?: string;
    start?: number;
    origin?: string;
    widget_referrer?: string;
    cc_load_policy?: 0 | 1;
    disablekb?: 0 | 1;
    enablejsapi?: 0 | 1;
  }

  interface PlayerEvent {
    target: Player;
  }

  class Player {
    constructor(
      element: HTMLElement,
      options: {
        videoId: string;
        height?: string | number;
        width?: string | number;
        playerVars?: PlayerVars;
        events?: {
          onReady?: (e: PlayerEvent) => void;
          onStateChange?: (e: PlayerEvent) => void;
          onError?: (e: PlayerEvent) => void;
        };
      },
    );
    playVideo(): void;
    pauseVideo(): void;
    mute(): void;
    unMute(): void;
    isMuted(): boolean;
    getCurrentTime(): number;
    getDuration(): number;
    getPlayerState(): number;
    seekTo(seconds: number, allowSeekAhead: boolean): void;
    destroy(): void;
  }
}

interface Window {
  YT: typeof YT;
  onYouTubeIframeAPIReady?: () => void;
}
