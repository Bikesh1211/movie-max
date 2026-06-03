"use client";

import { useCallback } from "react";
import {
  AppShell,
  Drawer,
  useMantineTheme,
} from "@mantine/core";
import { useDisclosure, useMediaQuery } from "@mantine/hooks";
import type { ReactNode } from "react";

import { BottomTabBar } from "@/components/layout/BottomTabBar";
import { AppSidebar } from "@/components/layout/Sidebar";
import { SidebarContext } from "@/components/layout/SidebarContext";
import { XpProvider } from "@/components/xp/XpProvider";
import { OnboardingGate } from "@/components/auth/OnboardingGate";

interface AppShellLayoutProps {
  children: ReactNode;
}

export function AppShellLayout({ children }: AppShellLayoutProps) {
  const [mobileOpened, { toggle: toggleMobile, close: closeMobile }] = useDisclosure();
  const [desktopOpened, { toggle: toggleDesktop }] = useDisclosure(true);
  const theme = useMantineTheme();
  const isDesktop = useMediaQuery(`(min-width: ${theme.breakpoints?.lg ?? "62em"})`);

  // Toggle wrapper for context
  const handleToggleDesktop = useCallback(() => {
    toggleDesktop();
  }, [toggleDesktop]);

  return (
    <SidebarContext.Provider value={{ desktopOpened, toggleDesktop: handleToggleDesktop, toggleMobile, closeMobile, mobileOpened }}>
      <AppShell
        layout="alt"
        header={{ height: 0 }}
        navbar={{
          width: desktopOpened ? 240 : 64,
          breakpoint: "lg",
          collapsed: { mobile: true, desktop: false },
        }}
        footer={{
          height: isDesktop ? 0 : 64,
        }}
        padding={0}
        transitionDuration={250}
        transitionTimingFunction="ease"
      >
        <AppShell.Navbar visibleFrom="lg">
          <AppSidebar
            desktopOpened={desktopOpened}
            onToggleDesktop={handleToggleDesktop}
          />
        </AppShell.Navbar>

        <Drawer
          opened={mobileOpened}
          onClose={closeMobile}
          size="80%"
          padding={0}
          withCloseButton={false}
          styles={{
            body: { padding: 0 },
            inner: { left: 0 },
            content: { borderRadius: 0 },
          }}
        >
          <AppSidebar
            desktopOpened={desktopOpened}
            onToggleDesktop={handleToggleDesktop}
            onCloseMobile={closeMobile}
          />
        </Drawer>

        <AppShell.Main>
          <XpProvider>
            <OnboardingGate>
              {children}
            </OnboardingGate>
          </XpProvider>
        </AppShell.Main>

        <AppShell.Footer hiddenFrom="lg">
          <BottomTabBar />
        </AppShell.Footer>
      </AppShell>
    </SidebarContext.Provider>
  );
}
