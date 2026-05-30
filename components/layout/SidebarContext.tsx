"use client";

import { createContext, useContext } from "react";

interface SidebarContextValue {
  desktopOpened: boolean;
  toggleDesktop: () => void;
  toggleMobile: () => void;
  closeMobile: () => void;
  mobileOpened: boolean;
}

const SidebarContext = createContext<SidebarContextValue>({
  desktopOpened: true,
  toggleDesktop: () => {},
  toggleMobile: () => {},
  closeMobile: () => {},
  mobileOpened: false,
});

export function useSidebar() {
  return useContext(SidebarContext);
}

export { SidebarContext };
