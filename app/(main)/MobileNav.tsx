"use client";

import { useCallback, useMemo } from "react";
import { useAuth } from "@clerk/nextjs";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Clapperboard,
  Plus,
  Search,
  User,
  Menu,
  LogIn,
  MessageSquareText,
  MessageSquare,
} from "lucide-react";
import { motion } from "framer-motion";
import { useSidebar } from "@/components/layout/SidebarContext";
import { useSignInModal } from "@/lib/hooks/useSignInModal";

interface Tab {
  id: string;
  label: string;
  href: string;
  icon: typeof Home;
}

const authTabs: Tab[] = [
  { id: "home", label: "Home", href: "/", icon: Home },
  { id: "clips", label: "Clips", href: "/clips", icon: Clapperboard },
  { id: "create", label: "Create", href: "/create", icon: Plus },
  { id: "messages", label: "Messages", href: "/messages", icon: MessageSquareText },
  { id: "search", label: "Search", href: "/search", icon: Search },
  { id: "profile", label: "Profile", href: "/profile", icon: User },
];

const guestTabs: Tab[] = [
  { id: "home", label: "Home", href: "/", icon: Home },
  { id: "search", label: "Search", href: "/search", icon: Search },
  { id: "reels", label: "Reels", href: "/reels", icon: Clapperboard },
  { id: "reviews", label: "Reviews", href: "/reviews", icon: MessageSquare },
];

function useActiveTab(pathname: string, tabs: Tab[]) {
  return useMemo(() => {
    for (const t of tabs) {
      if (t.href === "/" && pathname === "/") return t.id;
      if (t.href !== "/" && pathname.startsWith(t.href)) return t.id;
    }
    return tabs[0].id;
  }, [pathname, tabs]);
}

function TabButton({
  tab,
  isActive,
  onNavigate,
}: {
  tab: Tab;
  isActive: boolean;
  onNavigate: (href: string) => void;
}) {
  const Icon = tab.icon;

  return (
    <motion.button
      onClick={() => onNavigate(tab.href)}
      className="relative flex cursor-pointer touch-manipulation select-none flex-col items-center justify-center border-none bg-transparent outline-none"
      style={{
        WebkitTapHighlightColor: "transparent",
      }}
      whileTap={{ scale: 0.96 }}
      aria-label={tab.label}
      aria-current={isActive ? "page" : undefined}
      role="tab"
    >
      <Icon
        size={22}
        strokeWidth={isActive ? 2.5 : 1.75}
        style={{
          display: "block",
          color: isActive
            ? "var(--nav-active-color)"
            : "var(--mantine-color-dimmed)",
          transition: "color 0.2s ease",
        }}
      />
    </motion.button>
  );
}

export function MobileNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { isSignedIn, isLoaded } = useAuth();
  const { toggleMobile } = useSidebar();
  const { openSignIn, signInModal } = useSignInModal();

  const tabs = isSignedIn ? authTabs : guestTabs;
  const activeTab = useActiveTab(pathname, tabs);

  const onNavigate = useCallback(
    (href: string) => {
      router.push(href);
    },
    [router],
  );

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50"
      style={{ pointerEvents: "none" }}
      role="tablist"
      aria-label="Main navigation"
    >
      <div
        className="relative"
        style={{
          background: "var(--nav-bar-bg)",
          borderTop: "1px solid var(--nav-bar-divider)",
          paddingBottom: "env(safe-area-inset-bottom, 0px)",
          pointerEvents: "auto",
        }}
      >
        <div
          className="grid grid-cols-7"
          style={{
            height: 56,
            paddingLeft: "env(safe-area-inset-left, 0px)",
            paddingRight: "env(safe-area-inset-right, 0px)",
          }}
        >
          {/* Hamburger — grid column 1 */}
          <motion.button
            onClick={toggleMobile}
            className="flex cursor-pointer touch-manipulation select-none items-center justify-center border-none bg-transparent outline-none"
            style={{
              color: "var(--mantine-color-dimmed)",
              WebkitTapHighlightColor: "transparent",
            }}
            whileTap={{ scale: 0.92 }}
            aria-label="Open navigation menu"
          >
            <Menu size={20} strokeWidth={1.75} />
          </motion.button>

          {/* Guest Sign In button — always shows for guests */}
          {!isSignedIn && (
            <motion.button
              onClick={() => {
                if (isLoaded) openSignIn();
              }}
              className="flex cursor-pointer touch-manipulation select-none items-center justify-center border-none bg-transparent outline-none"
              style={{
                WebkitTapHighlightColor: "transparent",
              }}
              whileTap={{ scale: 0.96 }}
              aria-label="Sign in"
              role="tab"
            >
              <LogIn
                size={20}
                strokeWidth={1.75}
                style={{
                  display: "block",
                  color: "var(--mantine-color-dimmed)",
                  transition: "color 0.2s ease",
                }}
              />
            </motion.button>
          )}

          {/* Tabs — starts from column 2 or 3 depending on sign-in state */}
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <TabButton
                key={tab.id}
                tab={tab}
                isActive={isActive}
                onNavigate={onNavigate}
              />
            );
          })}
        </div>
      </div>

      {signInModal}
    </nav>
  );
}
