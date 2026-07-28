"use client";

import { Box } from "@mantine/core";
import { lazy, Suspense, type ReactNode } from "react";

import { SiteFooter } from "@/components/layout/SiteFooter";
import { TopNav } from "@/components/layout/TopNav";
import { XpProvider } from "@/components/xp/XpProvider";

// Loaded lazily — the palette only matters once ⌘K is pressed.
const QuickSearch = lazy(() =>
  import("@/components/search/QuickSearch").then((m) => ({ default: m.QuickSearch })),
);

interface AppShellLayoutProps {
  children: ReactNode;
}

/**
 * Full-bleed shell: a floating header over edge-to-edge content, with no
 * side rail. Pages own their own top spacing — the billboard deliberately
 * runs under the header, everything else clears it.
 */
export function AppShellLayout({ children }: AppShellLayoutProps) {
  return (
    <Box style={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <TopNav />

      {/*
        * Every route clears the fixed header by default. Pages with a
        * full-bleed hero opt out with `cine-full-bleed`, which pulls the
        * artwork back up under the header.
        */}
      <Box style={{ flex: 1, paddingTop: "var(--cine-header-height)" }}>
        <XpProvider>{children}</XpProvider>
      </Box>

      <SiteFooter />

      <Suspense fallback={null}>
        <QuickSearch />
      </Suspense>
    </Box>
  );
}
