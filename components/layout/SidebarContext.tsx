"use client";

import { createContext, useContext } from "react";

interface SidebarContextValue {
  desktopOpened: boolean;
  toggleDesktop: () => void;
  toggleMobile: () => void;
  mobileOpened: boolean;
}

const SidebarContext = createContext<SidebarContextValue>({
  desktopOpened: true,
  toggleDesktop: () => {},
  toggleMobile: () => {},
  mobileOpened: false,
});

export function useSidebar() {
  return useContext(SidebarContext);
}

export { SidebarContext };
