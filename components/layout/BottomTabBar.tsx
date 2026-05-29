"use client";

import { useAuth } from "@clerk/nextjs";
import { ActionIcon, Box, Paper } from "@mantine/core";
import { Bell, Home, LogIn, Menu, Plus, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSidebar } from "@/components/layout/SidebarContext";

const tabs = [
  { label: "Home", icon: Home, href: "/" },
  { label: "Create", icon: Plus, href: "/create", prominent: true },
  { label: "Notifications", icon: Bell, href: "/notifications" },
  { label: "Profile", icon: User, href: "/profile", requiresAuth: true as const },
];

export function BottomTabBar() {
  const pathname = usePathname();
  const { isSignedIn } = useAuth();
  const { toggleMobile } = useSidebar();

  const activeTab = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <Box
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100%",
        padding: "0 12px",
      }}
    >
      <Paper
        shadow="lg"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
          width: "100%",
          maxWidth: 400,
          padding: "6px 8px",
          borderRadius: 40,
          background: "rgba(30, 30, 40, 0.75)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "1px solid rgba(255, 255, 255, 0.08)",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
        }}
      >
        {/* Menu hamburger — opens sidebar drawer */}
        <ActionIcon
          onClick={toggleMobile}
          variant="subtle"
          color="gray.5"
          size="md"
          radius="xl"
          style={{ flex: 1 }}
        >
          <Menu size={20} />
        </ActionIcon>

        {tabs.map((item) => {
          const isActive = activeTab(item.href);

          if (item.requiresAuth && !isSignedIn) {
            return (
              <ActionIcon
                key={item.href}
                component={Link}
                href="/auth/login"
                variant="subtle"
                color="gray"
                size="md"
                radius="xl"
                style={{ flex: 1 }}
              >
                <LogIn size={20} />
              </ActionIcon>
            );
          }

          if (item.prominent) {
            return (
              <ActionIcon
                key={item.href}
                component={Link}
                href={item.href}
                size="md"
                radius="xl"
                style={{
                  flex: 1,
                  height: 36,
                  background: "linear-gradient(135deg, #7c3aed, #ec4899)",
                  boxShadow: "0 4px 15px rgba(124,58,237,0.4)",
                  border: "none",
                }}
              >
                <Plus size={20} color="white" />
              </ActionIcon>
            );
          }

          return (
            <ActionIcon
              key={item.href}
              component={Link}
              href={item.href}
              variant="subtle"
              color={isActive ? "white" : "gray.5"}
              size="md"
              radius="xl"
              style={{
                flex: 1,
                position: "relative",
                transition: "color 0.2s",
              }}
            >
              {isActive && (
                <Box
                  style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: 30,
                    background: "linear-gradient(135deg, rgba(124,58,237,0.3), rgba(236,72,153,0.2))",
                    boxShadow: "inset 0 0 0 1px rgba(124,58,237,0.15)",
                  }}
                />
              )}
              <Box
                style={{
                  position: "relative",
                  zIndex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <item.icon size={20} />
              </Box>
            </ActionIcon>
          );
        })}
      </Paper>
    </Box>
  );
}
