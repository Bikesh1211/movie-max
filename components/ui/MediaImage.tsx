"use client";

import { Box } from "@mantine/core";
import { Film, User } from "lucide-react";
import NextImage from "next/image";
import { useState } from "react";

interface MediaImageProps {
  /** Fully-qualified TMDB URL, or null when the item has no artwork. */
  src: string | null;
  alt: string;
  /** Responsive hint for the optimizer — always pass the rendered width. */
  sizes: string;
  /** Above-the-fold artwork skips lazy loading. */
  priority?: boolean;
  radius?: number;
  fallbackIcon?: "film" | "person";
}

/**
 * Fills its positioned parent with a TMDB image that fades in once
 * decoded, so rails resolve as a soft reveal instead of a pop-in.
 * Missing or broken artwork degrades to a neutral placeholder rather
 * than a broken-image glyph.
 */
export function MediaImage({
  src,
  alt,
  sizes,
  priority = false,
  radius = 0,
  fallbackIcon = "film",
}: MediaImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    const Icon = fallbackIcon === "person" ? User : Film;
    return (
      <Box
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--cine-layer-2)",
          borderRadius: radius,
        }}
      >
        <Icon size={28} color="var(--mantine-color-cineSphereDark-6)" />
      </Box>
    );
  }

  return (
    <>
      {!loaded && (
        <Box
          aria-hidden
          className="cine-shimmer"
          style={{ position: "absolute", inset: 0, borderRadius: radius }}
        />
      )}
      <NextImage
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        loading={priority ? undefined : "lazy"}
        className="cine-media"
        data-loaded={loaded}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        style={{ objectFit: "cover", borderRadius: radius }}
      />
    </>
  );
}
