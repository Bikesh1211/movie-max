"use client";

import { useCallback } from "react";
import { AppShell, useMantineTheme } from "@mantine/core";
import { useDisclosure, useMediaQuery } from "@mantine/hooks";
import type { ReactNode } from "react";

import { MobileNav } from "@/app/(main)/MobileNav";
import { MobileDrawer } from "@/components/layout/MobileDrawer";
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
          height: isDesktop ? 0 : 68,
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

        <MobileDrawer opened={mobileOpened} onClose={closeMobile}>
          <AppSidebar
            desktopOpened={desktopOpened}
            onToggleDesktop={handleToggleDesktop}
            onCloseMobile={closeMobile}
          />
        </MobileDrawer>

        <AppShell.Main>
          <XpProvider>
            <OnboardingGate>
              {children}
            </OnboardingGate>
          </XpProvider>
        </AppShell.Main>

        <AppShell.Footer hiddenFrom="lg">
          <MobileNav />
        </AppShell.Footer>
      </AppShell>
    </SidebarContext.Provider>
  );
}
