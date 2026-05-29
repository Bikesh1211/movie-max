"use client";

import { useAuth } from "@clerk/nextjs";
import { ActionIcon, Box, Paper, Text } from "@mantine/core";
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
        padding: "0 12px 4px",
      }}
    >
      <Paper
        shadow="lg"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-evenly",
          width: "100%",
          maxWidth: 420,
          padding: "4px 6px",
          borderRadius: 28,
          background: "rgba(22, 22, 32, 0.82)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          border: "1px solid rgba(255, 255, 255, 0.06)",
          boxShadow: "0 4px 24px rgba(0, 0, 0, 0.4)",
        }}
      >
        {/* Menu hamburger */}
        <ActionIcon
          onClick={toggleMobile}
          variant="subtle"
          color="gray.5"
          size="md"
          radius="xl"
          style={{ flex: 1, height: 40 }}
        >
          <Menu size={20} />
        </ActionIcon>

        {tabs.map((item) => {
          const isActive = activeTab(item.href);
          const iconColor = isActive ? "white" : "rgba(255,255,255,0.4)";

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
                style={{ flex: 1, height: 40 }}
              >
                <LogIn size={20} />
              </ActionIcon>
            );
          }

          if (item.prominent) {
            return (
              <Box key={item.href} style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center" }}>
                <ActionIcon
                  component={Link}
                  href={item.href}
                  size="lg"
                  radius="xl"
                  style={{
                    width: 42,
                    height: 42,
                    background: "linear-gradient(135deg, #7c3aed, #ec4899)",
                    boxShadow: "0 4px 16px rgba(124,58,237,0.45)",
                    border: "none",
                    transition: "transform 0.15s, box-shadow 0.15s",
                  }}
                >
                  <Plus size={22} color="white" />
                </ActionIcon>
              </Box>
            );
          }

          return (
            <ActionIcon
              key={item.href}
              component={Link}
              href={item.href}
              variant="subtle"
              size="md"
              radius="xl"
              style={{
                flex: 1,
                height: 40,
                position: "relative",
                transition: "color 0.2s",
              }}
            >
              <Box
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 2,
                }}
              >
                <item.icon size={20} color={iconColor} />
                <Box
                  style={{
                    width: 4,
                    height: 4,
                    borderRadius: "50%",
                    background: isActive
                      ? "linear-gradient(135deg, #7c3aed, #ec4899)"
                      : "transparent",
                    transition: "background 0.2s",
                  }}
                />
              </Box>
            </ActionIcon>
          );
        })}
      </Paper>
    </Box>
  );
}
