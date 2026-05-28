"use client";

import { useAuth } from "@clerk/nextjs";
import { ActionIcon, Box, Paper } from "@mantine/core";
import { Bell, Home, LogIn, Plus, Search, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthModal } from "@/components/auth/useAuthModal";

const tabItems = [
  { label: "Home", icon: Home, href: "/" },
  { label: "Search", icon: Search, href: "/search" },
  { label: "Create", icon: Plus, href: "/create", prominent: true },
  { label: "Notifications", icon: Bell, href: "/notifications" },
  { label: "Profile", icon: User, href: "/profile", requiresAuth: true as const },
];

export function BottomTabBar() {
  const pathname = usePathname();
  const { isSignedIn } = useAuth();
  const { open } = useAuthModal();

  return (
    <Paper
      shadow="md"
      radius={0}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-around",
        height: "100%",
        borderTop: "1px solid var(--mantine-color-cineSphereDark-4)",
      }}
    >
      {tabItems.map((item) => {
        const isActive = pathname === item.href;

        if (item.requiresAuth && !isSignedIn) {
          return (
            <ActionIcon
              key={item.href}
              variant="subtle"
              color="gray"
              size="lg"
              onClick={open}
            >
              <LogIn size={22} />
            </ActionIcon>
          );
        }

        if (item.prominent) {
          return (
            <Box key={item.href} style={{ position: "relative", marginTop: -16 }}>
              <ActionIcon
                component={Link}
                href={item.href}
                size={48}
                radius="xl"
                variant="gradient"
                gradient={{ from: "#7c3aed", to: "#ec4899", deg: 135 }}
                style={{
                  boxShadow: "0 4px 15px rgba(124,58,237,0.4)",
                }}
              >
                <Plus size={24} color="white" />
              </ActionIcon>
            </Box>
          );
        }

        return (
          <ActionIcon
            key={item.href}
            component={Link}
            href={item.href}
            variant={isActive ? "filled" : "subtle"}
            color={isActive ? "cineSphereViolet" : "gray"}
            size="lg"
          >
            <item.icon size={22} />
          </ActionIcon>
        );
      })}
    </Paper>
  );
}
