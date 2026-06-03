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
  isSignedIn,
  isLoaded,
}: {
  tab: Tab;
  isActive: boolean;
  onNavigate: (href: string) => void;
  isSignedIn: boolean | undefined;
  isLoaded: boolean;
}) {
  const Icon = tab.icon;

  const needsLogin = tab.requiresAuth && isLoaded && !isSignedIn;

  if (tab.id === "create") {
    return (
      <motion.button
        key={tab.id}
        onClick={() => onNavigate(tab.href)}
        className="relative flex cursor-pointer touch-manipulation items-center justify-center border-none bg-transparent outline-none"
        style={{ flex: 1, height: 44, WebkitTapHighlightColor: "transparent" }}
        whileTap={{ scale: 0.88 }}
        aria-label={tab.label}
        aria-current={isActive ? "page" : undefined}
        role="tab"
      >
        <motion.div
          className="flex items-center justify-center rounded-full"
          style={{
            width: 38,
            height: 38,
            background: "linear-gradient(135deg, #7c3aed, #ec4899)",
            boxShadow: "0 4px 16px rgba(124,58,237,0.4)",
          }}
          animate={
            isActive
              ? {
                  rotate: [0, 0, 0],
                  scale: [1, 1.08, 1],
                }
              : { rotate: 0, scale: 1 }
          }
          transition={{ duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
        >
          <Plus size={22} color="white" strokeWidth={2.5} />
        </motion.div>
        {isActive && (
          <motion.div
            layoutId="nav-pill"
            className="absolute inset-0 -z-10 rounded-full"
            style={{ backgroundColor: "rgba(124,58,237,0.15)" }}
            transition={{ type: "spring", stiffness: 500, damping: 35, mass: 0.9 }}
          />
        )}
      </motion.button>
    );
  }

  if (needsLogin) {
    return (
      <motion.button
        key={tab.id}
        onClick={() => onNavigate("/auth/login")}
        className="relative flex cursor-pointer touch-manipulation flex-col items-center justify-center gap-0.5 border-none bg-transparent outline-none text-[var(--color-text-secondary)]"
        style={{ flex: 1, height: 44, WebkitTapHighlightColor: "transparent" }}
        whileTap={{ scale: 0.88 }}
        aria-label={`Sign in to view ${tab.label}`}
        role="tab"
      >
        <LogIn size={20} strokeWidth={1.75} />
      </motion.button>
    );
  }

  return (
    <motion.button
      key={tab.id}
      onClick={() => onNavigate(tab.href)}
      className={`relative flex cursor-pointer touch-manipulation select-none flex-col items-center justify-center gap-0.5 border-none bg-transparent outline-none ${
        isActive ? "text-white" : "text-gray-400 dark:text-gray-500"
      }`}
      style={{ flex: 1, height: 44, WebkitTapHighlightColor: "transparent" }}
      whileTap={{ scale: 0.88 }}
      aria-label={tab.label}
      aria-current={isActive ? "page" : undefined}
      role="tab"
    >
      <motion.div
        animate={isActive ? { y: -1 } : { y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        <Icon
          size={22}
          strokeWidth={isActive ? 2.5 : 1.75}
          className="transition-all duration-200"
        />
      </motion.div>
      <motion.span
        className="text-[9px] font-medium leading-none"
        animate={isActive ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 }}
        transition={{ duration: 0.15 }}
      >
        {tab.label}
      </motion.span>
      {isActive && (
        <motion.div
          layoutId="nav-pill"
          className="absolute inset-0 -z-10 rounded-full dark:bg-white/[0.08] bg-black/[0.06]"
          transition={{ type: "spring", stiffness: 500, damping: 35, mass: 0.9 }}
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
        paddingBottom: "max(env(safe-area-inset-bottom, 8px), 10px)",
        paddingLeft: "env(safe-area-inset-left, 12px)",
        paddingRight: "env(safe-area-inset-right, 12px)",
        pointerEvents: "none",
      }}
      role="tablist"
      aria-label="Main navigation"
    >
      <div
        className="relative flex items-center dark:bg-[rgba(14,14,22,0.82)] bg-[rgba(255,255,255,0.82)]"
        style={{
          width: "100%",
          maxWidth: 400,
          padding: "4px 4px",
          borderRadius: 9999,
          backdropFilter: "blur(28px)",
          WebkitBackdropFilter: "blur(28px)",
          border: "1px solid var(--mantine-color-default-border, rgba(255,255,255,0.07))",
          boxShadow: `
            0 4px 30px rgba(0,0,0,0.2),
            0 1px 0 rgba(255,255,255,0.05) inset,
            0 0 0 1px rgba(255,255,255,0.02)
          `,
          pointerEvents: "auto",
        }}
      >
        {/* Hamburger */}
        <motion.button
          onClick={toggleMobile}
          className="flex cursor-pointer touch-manipulation select-none items-center justify-center border-none bg-transparent outline-none dark:text-gray-400 text-gray-500"
          style={{
            width: 38,
            height: 44,
            flexShrink: 0,
            WebkitTapHighlightColor: "transparent",
          }}
          whileTap={{ scale: 0.85 }}
          aria-label="Open navigation menu"
        >
          <Menu size={19} strokeWidth={1.75} />
        </motion.button>

        {/* Tabs */}
        {tabs.map((tab) => (
          <TabIcon
            key={tab.id}
            tab={tab}
            isActive={activeTab === tab.id}
            onNavigate={onNavigate}
            isSignedIn={isSignedIn}
            isLoaded={isLoaded}
          />
        ))}
      </div>
    </nav>
  );
}
