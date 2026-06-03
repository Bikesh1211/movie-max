"use client";

import { useCallback, useMemo } from "react";
import { useAuth } from "@clerk/nextjs";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Search,
  Plus,
  Clapperboard,
  User,
  Menu,
  LogIn,
} from "lucide-react";
import { motion } from "framer-motion";
import { useSidebar } from "@/components/layout/SidebarContext";

interface Tab {
  id: string;
  label: string;
  href: string;
  icon: typeof Home;
  requiresAuth?: boolean;
}

const tabs: Tab[] = [
  { id: "home", label: "Home", href: "/", icon: Home },
  { id: "search", label: "Search", href: "/search", icon: Search },
  { id: "create", label: "Create", href: "/create", icon: Plus },
  { id: "clips", label: "Clips", href: "/clips", icon: Clapperboard },
  { id: "profile", label: "Profile", href: "/profile", icon: User, requiresAuth: true },
];

function useActiveTab(pathname: string) {
  return useMemo(() => {
    for (const t of tabs) {
      if (t.href === "/" && pathname === "/") return t.id;
      if (t.href !== "/" && pathname.startsWith(t.href)) return t.id;
    }
    return tabs[0].id;
  }, [pathname]);
}

function TabIcon({
  tab,
  isActive,
  onNavigate,
}: {
  tab: Tab;
  isActive: boolean;
  onNavigate: (href: string) => void;
}) {
  const Icon = tab.icon;

  if (tab.id === "create") {
    return (
      <motion.button
        key={tab.id}
        onClick={() => onNavigate(tab.href)}
        className="relative flex cursor-pointer touch-manipulation items-center justify-center border-none bg-transparent outline-none"
        style={{ flex: 1, height: 44, WebkitTapHighlightColor: "transparent" }}
        whileTap={{ scale: 0.92 }}
        aria-label={tab.label}
        aria-current={isActive ? "page" : undefined}
        role="tab"
      >
        <motion.div
          className="flex items-center justify-center rounded-full"
          style={{
            width: 36,
            height: 36,
            background: "linear-gradient(135deg, #7c3aed, #ec4899)",
            boxShadow: "0 2px 12px rgba(124,58,237,0.35)",
            position: "relative",
            zIndex: 1,
          }}
          animate={isActive ? { scale: [1, 1.1, 1] } : { scale: 1 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          <Plus size={20} color="white" strokeWidth={2.5} />
        </motion.div>
        {isActive && (
          <motion.div
            layoutId="nav-pill"
            className="absolute inset-0 rounded-full"
            style={{ backgroundColor: "rgba(124,58,237,0.12)" }}
            transition={{ type: "spring", stiffness: 400, damping: 30, mass: 0.8 }}
          />
        )}
      </motion.button>
    );
  }

  const isCreate = false;

  return (
    <motion.button
      key={tab.id}
      onClick={() => onNavigate(tab.href)}
      className="relative flex cursor-pointer touch-manipulation select-none items-center justify-center border-none bg-transparent outline-none"
      style={{
        flex: 1,
        height: 44,
        WebkitTapHighlightColor: "transparent",
      }}
      whileTap={{ scale: 0.92 }}
      aria-label={tab.label}
      aria-current={isActive ? "page" : undefined}
      role="tab"
    >
      <motion.div
        animate={isActive ? { y: -1 } : { y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        style={{
          color: isActive
            ? "var(--mantine-color-text)"
            : "var(--mantine-color-dimmed)",
        }}
      >
        <Icon size={22} strokeWidth={isActive ? 2.5 : 1.75} style={{ display: "block" }} />
      </motion.div>
      {isActive && (
        <motion.div
          layoutId="nav-pill"
          className="absolute inset-0 rounded-full"
          style={{ backgroundColor: "rgba(124,58,237,0.12)" }}
          transition={{ type: "spring", stiffness: 400, damping: 30, mass: 0.8 }}
        />
      )}
    </motion.button>
  );
}

export function MobileNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { isSignedIn, isLoaded } = useAuth();
  const { toggleMobile } = useSidebar();

  const activeTab = useActiveTab(pathname);

  const onNavigate = useCallback(
    (href: string) => {
      router.push(href);
    },
    [router],
  );

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 flex justify-center"
      style={{
        paddingBottom: "max(env(safe-area-inset-bottom, 4px), 8px)",
        paddingLeft: "env(safe-area-inset-left, 8px)",
        paddingRight: "env(safe-area-inset-right, 8px)",
        pointerEvents: "none",
      }}
      role="tablist"
      aria-label="Main navigation"
    >
      <div
        className="flex items-center"
        style={{
          width: "100%",
          maxWidth: 420,
          padding: "6px 6px",
          borderRadius: 9999,
          backdropFilter: "blur(32px)",
          WebkitBackdropFilter: "blur(32px)",
          background: "var(--nav-glass-bg)",
          border: "1px solid var(--nav-glass-border)",
          boxShadow: "var(--nav-glass-shadow)",
          pointerEvents: "auto",
        }}
      >
        {/* Hamburger menu trigger */}
        <motion.button
          onClick={toggleMobile}
          className="flex cursor-pointer touch-manipulation select-none items-center justify-center border-none bg-transparent outline-none"
          style={{
            width: 44,
            height: 44,
            flexShrink: 0,
            color: "var(--mantine-color-dimmed)",
            WebkitTapHighlightColor: "transparent",
          }}
          whileTap={{ scale: 0.9 }}
          aria-label="Open navigation menu"
        >
          <Menu size={20} strokeWidth={1.75} />
        </motion.button>

        {/* Tabs */}
        <div className="flex flex-1 items-center" style={{ gap: 2 }}>
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            const needsLogin = tab.requiresAuth && isLoaded && !isSignedIn;

            if (needsLogin) {
              return (
                <motion.button
                  key={tab.id}
                  onClick={() => onNavigate("/auth/login")}
                  className="relative flex cursor-pointer touch-manipulation items-center justify-center border-none bg-transparent outline-none"
                  style={{
                    flex: 1,
                    height: 44,
                    WebkitTapHighlightColor: "transparent",
                    color: "var(--mantine-color-dimmed)",
                  }}
                  whileTap={{ scale: 0.92 }}
                  aria-label={`Sign in to view ${tab.label}`}
                  role="tab"
                >
                  <LogIn size={20} strokeWidth={1.75} style={{ display: "block" }} />
                </motion.button>
              );
            }

            return (
              <TabIcon
                key={tab.id}
                tab={tab}
                isActive={isActive}
                onNavigate={onNavigate}
              />
            );
          })}
        </div>
      </div>
    </nav>
  );
}
