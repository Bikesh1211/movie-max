"use client";

import { createContext, useContext } from "react";

interface SidebarContextValue {
  desktopOpened: boolean;
  toggleDesktop: () => void;
}

const SidebarContext = createContext<SidebarContextValue>({
  desktopOpened: true,
  toggleDesktop: () => {},
});

export function useSidebar() {
  return useContext(SidebarContext);
}

export { SidebarContext };
