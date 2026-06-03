"use client";

import { useAuth, useClerk } from "@clerk/nextjs";
import {
  ActionIcon,
  Box,
  Divider,
  Group,
  NavLink,
  Stack,
  Text,
  Tooltip,
  UnstyledButton,
  useMantineColorScheme,
} from "@mantine/core";
import {
  Bell,
  BookMarked,
  BookOpen,
  Bookmark,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Film,
  Home,
  LogIn,
  LogOut,
  Mail,
  MessageSquare,
  Moon,
  Plus,
  Search,
  Shuffle,
  Sun,
  Swords,
  Tv,
  User,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

interface SidebarProps {
  desktopOpened: boolean;
  onToggleDesktop: () => void;
  onCloseMobile?: () => void;
}

const discoverItems = [
  { label: "Home", icon: Home, href: "/" },
  { label: "Search", icon: Search, href: "/search" },
  { label: "Movies", icon: Film, href: "/movies" },
  { label: "TV Shows", icon: Tv, href: "/tv" },
  { label: "Trailers", icon: Clapperboard, href: "/reels" },
  { label: "Clips", icon: Film, href: "/clips" },
  { label: "Reviews", icon: MessageSquare, href: "/reviews" },
  // { label: "Quotes", icon: BookOpen, href: "/quotes" },
  { label: "Upcoming", icon: Calendar, href: "/upcoming" },
  // { label: "Battles", icon: Swords, href: "/battles" },
  { label: "Recommend Movie", icon: Shuffle, href: "/recommend" },
];

const socialItems = [
  { label: "Friends", icon: Users, href: "/friends" },
  { label: "Messages", icon: Mail, href: "/messages" },
  { label: "Notifications", icon: Bell, href: "/notifications" },
];

const libraryItems = [
  { label: "Library", icon: Bookmark, href: "/library" },
  { label: "Profile", icon: User, href: "/profile" },
];

export function AppSidebar({
  desktopOpened,
  onToggleDesktop,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();
  const { isSignedIn } = useAuth();
  const clerk = useClerk();
  const { colorScheme, toggleColorScheme } = useMantineColorScheme();
  const isDark = colorScheme === "dark";

  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});

  const toggleSection = (section: string) => {
    setCollapsedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const closeMobile = () => {
    onCloseMobile?.();
  };

  return (
    <Stack h="100%" gap={0}>
      <Box style={{ flex: 1, overflow: "auto" }}>
        <Box
          px={desktopOpened ? "md" : "xs"}
          py="md"
          style={{ display: "flex", alignItems: "center", gap: 12 }}
        >
          <ActionIcon
            variant="subtle"
            onClick={onToggleDesktop}
            size="lg"
            visibleFrom="lg"
          >
            {desktopOpened ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
          </ActionIcon>
          <ActionIcon
            variant="subtle"
            onClick={closeMobile}
            size="lg"
            hiddenFrom="lg"
          >
            <X size={20} />
          </ActionIcon>
          {desktopOpened && (
            <Text
              fw={700}
              size="lg"
              style={{ fontFamily: "var(--font-display)" }}
              variant="filled"
            >
              CineLinq
            </Text>
          )}
        </Box>

        <Divider mb="sm" />

        <Stack gap={2} px={desktopOpened ? "sm" : "xs"}>
          {desktopOpened ? (
            <UnstyledButton onClick={() => toggleSection("discover")} px="sm" py={4} style={{ borderRadius: "var(--mantine-radius-md)" }}>
              <Group gap={4} wrap="nowrap">
                {collapsedSections.discover ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                <Text size="xs" fw={600} c="dimmed" style={{ letterSpacing: 1, textTransform: "uppercase" }}>
                  Discover
                </Text>
              </Group>
            </UnstyledButton>
          ) : (
            <Text size="xs" fw={600} c="dimmed" px="sm" pb={4} style={{ letterSpacing: 1, textTransform: "uppercase" }}>
              {""}
            </Text>
          )}
          {(!collapsedSections.discover || !desktopOpened) && discoverItems.map((item) => {
            const isActive = pathname === item.href;
            const link = (
              <NavLink
                key={item.href}
                component={Link}
                href={item.href}
                onClick={closeMobile}
                label={desktopOpened ? item.label : undefined}
                leftSection={<item.icon size={20} />}
                active={isActive}
                variant="filled"
                color={isActive ? "cineSphereViolet" : undefined}
                style={{ borderRadius: "var(--mantine-radius-md)" }}
                p="sm"
              />
            );

            if (!desktopOpened) {
              return (
                <Tooltip
                  key={item.href}
                  label={item.label}
                  position="right"
                  offset={8}
                >
                  {link}
                </Tooltip>
              );
            }
            return link;
          })}
        </Stack>

        <Divider my="sm" />

        <Stack gap={2} px={desktopOpened ? "sm" : "xs"}>
          {desktopOpened ? (
            <UnstyledButton onClick={() => toggleSection("social")} px="sm" py={4} style={{ borderRadius: "var(--mantine-radius-md)" }}>
              <Group gap={4} wrap="nowrap">
                {collapsedSections.social ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                <Text size="xs" fw={600} c="dimmed" style={{ letterSpacing: 1, textTransform: "uppercase" }}>
                  Social
                </Text>
              </Group>
            </UnstyledButton>
          ) : (
            <Text size="xs" fw={600} c="dimmed" px="sm" pb={4} style={{ letterSpacing: 1, textTransform: "uppercase" }}>
              {""}
            </Text>
          )}
          {(!collapsedSections.social || !desktopOpened) && socialItems.map((item) => {
            const isActive = pathname === item.href;
            const link = (
              <NavLink
                key={item.href}
                component={Link}
                href={item.href}
                onClick={closeMobile}
                label={desktopOpened ? item.label : undefined}
                leftSection={<item.icon size={20} />}
                active={isActive}
                variant="filled"
                color={isActive ? "cineSphereViolet" : undefined}
                style={{ borderRadius: "var(--mantine-radius-md)" }}
                p="sm"
              />
            );

            if (!desktopOpened) {
              return (
                <Tooltip
                  key={item.href}
                  label={item.label}
                  position="right"
                  offset={8}
                >
                  {link}
                </Tooltip>
              );
            }
            return link;
          })}
        </Stack>

        <Divider my="sm" />

        <Stack gap={2} px={desktopOpened ? "sm" : "xs"}>
          {desktopOpened ? (
            <UnstyledButton onClick={() => toggleSection("library")} px="sm" py={4} style={{ borderRadius: "var(--mantine-radius-md)" }}>
              <Group gap={4} wrap="nowrap">
                {collapsedSections.library ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                <Text size="xs" fw={600} c="dimmed" style={{ letterSpacing: 1, textTransform: "uppercase" }}>
                  Library
                </Text>
              </Group>
            </UnstyledButton>
          ) : null}
          {(!collapsedSections.library || !desktopOpened) && libraryItems.map((item) => {
            const isActive = pathname === item.href.split("?")[0];
            const link = (
              <NavLink
                key={item.href}
                component={Link}
                href={item.href}
                onClick={closeMobile}
                label={desktopOpened ? item.label : undefined}
                leftSection={<item.icon size={20} />}
                active={isActive}
                variant="filled"
                color={isActive ? "cineSphereViolet" : undefined}
                style={{ borderRadius: "var(--mantine-radius-md)" }}
                p="sm"
              />
            );

            if (!desktopOpened) {
              return (
                <Tooltip
                  key={item.href}
                  label={item.label}
                  position="right"
                  offset={8}
                >
                  {link}
                </Tooltip>
              );
            }
            return link;
          })}
        </Stack>
      </Box>

      <Box px={desktopOpened ? "sm" : "xs"} pb="md">
        <Divider mb="sm" />

        <NavLink
          label={desktopOpened ? (isDark ? "Light Mode" : "Dark Mode") : undefined}
          leftSection={
            isDark ? <Sun size={20} /> : <Moon size={20} />
          }
          onClick={() => toggleColorScheme()}
          style={{ borderRadius: "var(--mantine-radius-md)" }}
          p="sm"
        />
        {isSignedIn ? (
          <NavLink
            label={desktopOpened ? "Sign Out" : undefined}
            leftSection={<LogOut size={20} />}
            onClick={() => clerk.signOut()}
            style={{ borderRadius: "var(--mantine-radius-md)" }}
            p="sm"
            c="dimmed"
          />
        ) : (
          <NavLink
            label={desktopOpened ? "Sign In" : undefined}
            leftSection={<LogIn size={20} />}
            component={Link}
            href="/auth/login"
            onClick={closeMobile}
            style={{ borderRadius: "var(--mantine-radius-md)" }}
            p="sm"
          />
        )}
      </Box>
    </Stack>
  );
}
