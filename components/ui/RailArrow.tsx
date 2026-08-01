"use client";

import { Box } from "@mantine/core";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface RailArrowProps {
  side: "left" | "right";
  /** At the end of the track the arrow stays mounted but inert. */
  disabled: boolean;
  onClick: () => void;
  /** Row title, so the accessible name says which row moves. */
  label: string;
}

/**
 * The edge control on a content row: a full-height panel sitting in the
 * page gutter rather than a button floating over the artwork.
 *
 * It stays mounted when it can't move any further — a control that
 * vanishes at the end of a row makes the row's width feel unstable, and
 * an unmounted button loses keyboard focus mid-interaction.
 */
export function RailArrow({ side, disabled, onClick, label }: RailArrowProps) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;

  return (
    <Box
      component="button"
      type="button"
      data-rail-arrow
      data-side={side}
      onClick={onClick}
      disabled={disabled}
      aria-label={`Scroll ${label} ${side}`}
      aria-hidden={disabled}
      tabIndex={disabled ? -1 : undefined}
      style={{
        position: "absolute",
        [side]: 0,
        top: 0,
        bottom: 0,
        // The panel fills the gutter exactly, flush against the first
        // card. Anything wider would hang off the edge of the page.
        width: "var(--cine-gutter)",
        transform: side === "left" ? "translateX(-100%)" : "translateX(100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        border: "none",
        padding: 0,
        background: "rgba(8, 8, 12, 0.55)",
        color: "white",
        cursor: disabled ? "default" : "pointer",
        zIndex: 3,
      }}
    >
      <Icon size={30} strokeWidth={2.5} aria-hidden />
    </Box>
  );
}
