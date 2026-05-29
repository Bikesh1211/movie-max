"use client";

import { useAuth } from "@clerk/nextjs";
import { ActionIcon, Box, Paper } from "@mantine/core";
import { Bell, Home, LogIn, Plus, Search, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { label: "Home", icon: Home, href: "/" },
  { label: "Search", icon: Search, href: "/search" },
  { label: "Create", icon: Plus, href: "/create", prominent: true },
  { label: "Notifications", icon: Bell, href: "/notifications" },
  { label: "Profile", icon: User, href: "/profile", requiresAuth: true as const },
];

export function BottomTabBar() {
  const pathname = usePathname();
  const { isSignedIn } = useAuth();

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
        padding: "0 16px",
      }}
    >
      <Paper
        shadow="lg"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 4,
          width: "100%",
          maxWidth: 480,
          padding: "6px 12px",
          borderRadius: 40,
          background: "rgba(30, 30, 40, 0.75)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "1px solid rgba(255, 255, 255, 0.08)",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
        }}
      >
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
                size="lg"
                radius="xl"
                style={{ flex: 1 }}
              >
                <LogIn size={22} />
              </ActionIcon>
            );
          }

          if (item.prominent) {
            return (
              <ActionIcon
                key={item.href}
                component={Link}
                href={item.href}
                size="lg"
                radius="xl"
                style={{
                  flex: 1,
                  height: 40,
                  background: "linear-gradient(135deg, #7c3aed, #ec4899)",
                  boxShadow: "0 4px 15px rgba(124,58,237,0.4)",
                  border: "none",
                }}
              >
                <Plus size={22} color="white" />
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
              size="lg"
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
                <item.icon size={22} />
              </Box>
            </ActionIcon>
          );
        })}
      </Paper>
    </Box>
  );
}
