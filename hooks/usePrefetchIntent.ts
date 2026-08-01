"use client";

import { useCallback, useState } from "react";

export interface PrefetchIntent {
  /** Pass straight to `<Link prefetch>`. */
  prefetch: false | undefined;
  /** Call from whatever signals intent — hover, focus, first touch. */
  arm: () => void;
  /**
   * Spread onto the element that signals intent. Components with their
   * own handlers on these events should call `arm` from those instead,
   * so the spread doesn't overwrite them.
   */
  intentProps: {
    onMouseEnter: () => void;
    onFocus: () => void;
    onTouchStart: () => void;
  };
}

/**
 * Route prefetching driven by intent rather than by visibility.
 *
 * In the App Router, `prefetch={false}` disables prefetching outright —
 * there is no hover fallback, that behaviour belongs to the Pages
 * Router. So a grid of cards has two bad options: prefetch every link
 * that scrolls into view, which on a home page of a hundred titles means
 * a hundred route fetches nobody asked for, or prefetch nothing and pay
 * the full cost on every click.
 *
 * This takes the third option. Links start opted out, and flip to the
 * default behaviour the moment a pointer, finger or focus ring reaches
 * them — which is a beat or two before the click, and exactly the window
 * a prefetch needs. Once armed it stays armed; re-arming on every
 * pointer pass would just re-request what is already cached.
 *
 * Prefetching only runs in production builds; in development this is
 * inert by design.
 */
export function usePrefetchIntent(): PrefetchIntent {
  const [armed, setArmed] = useState(false);
  const arm = useCallback(() => setArmed(true), []);

  return {
    prefetch: armed ? undefined : false,
    arm,
    intentProps: { onMouseEnter: arm, onFocus: arm, onTouchStart: arm },
  };
}
