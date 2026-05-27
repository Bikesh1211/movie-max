"use client";

import {
  AppShell,
  Burger,
  Group,
  useMantineColorScheme,
  useMantineTheme,
} from "@mantine/core";
import { useDisclosure, useMediaQuery } from "@mantine/hooks";
import type { ReactNode } from "react";

import { BottomTabBar } from "@/components/layout/BottomTabBar";
import { AppSidebar } from "@/components/layout/Sidebar";

interface AppShellLayoutProps {
  children: ReactNode;
}

export function AppShellLayout({ children }: AppShellLayoutProps) {
  const [mobileOpened, { toggle: toggleMobile }] = useDisclosure();
  const [desktopOpened, { toggle: toggleDesktop }] = useDisclosure(true);
  const theme = useMantineTheme();
  const isDesktop = useMediaQuery(`(min-width: ${theme.breakpoints?.lg ?? "62em"})`);

  return (
    <AppShell
      layout="alt"
      header={{ height: 0 }}
      navbar={{
        width: desktopOpened ? 240 : 64,
        breakpoint: "lg",
        collapsed: { mobile: !mobileOpened, desktop: !desktopOpened },
      }}
      footer={{
        height: isDesktop ? 0 : 64,
      }}
      padding={0}
      transitionDuration={250}
      transitionTimingFunction="ease"
    >
      <AppShell.Navbar>
        <AppSidebar
          desktopOpened={desktopOpened}
          onToggleDesktop={toggleDesktop}
          mobileOpened={mobileOpened}
          onToggleMobile={toggleMobile}
        />
      </AppShell.Navbar>

      <AppShell.Main>
        {children}
      </AppShell.Main>

      <AppShell.Footer hiddenFrom="lg">
        <BottomTabBar />
      </AppShell.Footer>
    </AppShell>
  );
}
