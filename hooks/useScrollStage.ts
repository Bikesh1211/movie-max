"use client";

import { useEffect, useState } from "react";

export type ScrollStage = "top" | "lifted" | "solid";

/** Where the header stops floating, and where it becomes opaque. */
const LIFTED_AFTER = 8;
const SOLID_AFTER = 88;

function stageFor(y: number): ScrollStage {
  if (y >= SOLID_AFTER) return "solid";
  if (y >= LIFTED_AFTER) return "lifted";
  return "top";
}

/**
 * The header's scroll state, as one of three named stages.
 *
 * Reporting a stage rather than a pixel offset is the whole point: a
 * hook that returns `scrollY` re-renders its consumer on every frame of
 * every scroll, which for a component as wide as a site header means
 * re-rendering the navigation, the avatar and the search field sixty
 * times a second to change one background colour. This re-renders only
 * when the stage actually changes — twice per page, not per frame.
 *
 * Reads are coalesced into an animation frame so the scroll listener
 * itself never forces layout mid-scroll.
 */
export function useScrollStage(): ScrollStage {
  const [stage, setStage] = useState<ScrollStage>("top");

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      setStage(stageFor(window.scrollY));
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(measure);
    };

    // Restored scroll positions mean the page may not start at the top.
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return stage;
}
