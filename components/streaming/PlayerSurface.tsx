"use client";

import { createContext, useContext, useMemo } from "react";

const PlayerSurfaceContext = createContext<HTMLElement | null>(null);

export const PlayerSurfaceProvider = PlayerSurfaceContext.Provider;

/**
 * The element that floating UI must portal into while playback is open.
 *
 * A browser fullscreen element only paints its own subtree, so anything
 * portalled to `document.body` — menus, select dropdowns, tooltips — is
 * invisible during fullscreen playback. Components inside the player
 * pass this as their portal target; outside the player it's `null` and
 * they portal to the body as usual.
 */
export function usePlayerSurface(): HTMLElement | null {
  return useContext(PlayerSurfaceContext);
}

/** Ready-made props for any Mantine component that renders in a portal. */
export function usePortalTargetProps() {
  const surface = usePlayerSurface();
  return useMemo(
    () => (surface ? { portalProps: { target: surface } } : {}),
    [surface],
  );
}
