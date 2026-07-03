"use client";

import { useAuth, useClerk } from "@clerk/nextjs";
import {
  ActionIcon,
  Box,
  Button,
  Divider,
  NavLink,
  Stack,
  Text,
  Tooltip,
  useMantineColorScheme,
} from "@mantine/core";
import {
  Bell,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Compass,
  Film,
  Home,
  LogIn,
  LogOut,
  Mail,
  MessageSquare,
  Moon,
  Shuffle,
  Sun,
  Target,
  Tv,
  User,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSignInModal } from "@/lib/hooks/useSignInModal";

interface SidebarProps {
  desktopOpened: boolean;
  onToggleDesktop: () => void;
  onCloseMobile?: () => void;
}

const discoverItems = [
  { label: "Home", icon: Home, href: "/" },
  { label: "Movies", icon: Film, href: "/movies" },
  { label: "TV Shows", icon: Tv, href: "/tv" },
  { label: "Trailers", icon: Clapperboard, href: "/reels" },
  { label: "Clips", icon: Film, href: "/clips" },
  { label: "Reviews", icon: MessageSquare, href: "/reviews" },
  { label: "Predictions", icon: Target, href: "/predictions" },
  // { label: "Quotes", icon: BookOpen, href: "/quotes" },
  // { label: "Upcoming", icon: Calendar, href: "/upcoming" },
  // { label: "Battles", icon: Swords, href: "/battles" },
  { label: "Recommend", icon: Shuffle, href: "/recommend" },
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
  const { openSignIn, signInModal } = useSignInModal();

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
            <>
              <NavLink
                label="Discover"
                leftSection={<Compass size={20} />}
                defaultOpened
                variant="filled"
                style={{ borderRadius: "var(--mantine-radius-md)" }}
                p="sm"
                childrenOffset={8}
              >
                {discoverItems.map((item) => (
                  <NavLink
                    key={item.href}
                    component={Link}
                    href={item.href}
                    onClick={closeMobile}
                    label={item.label}
                    leftSection={<item.icon size={18} />}
                    active={pathname === item.href}
                    variant="filled"
                    color={pathname === item.href ? "cineSphereViolet" : undefined}
                    style={{ borderRadius: "var(--mantine-radius-md)" }}
                    p="sm"
                  />
                ))}
              </NavLink>

              {isSignedIn && (
                <>
                  <Divider my="sm" />

                  <NavLink
                    label="Social"
                    leftSection={<Users size={20} />}
                    defaultOpened
                    variant="filled"
                    style={{ borderRadius: "var(--mantine-radius-md)" }}
                    p="sm"
                    childrenOffset={8}
                  >
                    {socialItems.map((item) => (
                      <NavLink
                        key={item.href}
                        component={Link}
                        href={item.href}
                        onClick={closeMobile}
                        label={item.label}
                        leftSection={<item.icon size={18} />}
                        active={pathname === item.href}
                        variant="filled"
                        color={pathname === item.href ? "cineSphereViolet" : undefined}
                        style={{ borderRadius: "var(--mantine-radius-md)" }}
                        p="sm"
                      />
                    ))}
                  </NavLink>

                  <Divider my="sm" />

                  <NavLink
                    label="Library"
                    leftSection={<Bookmark size={20} />}
                    defaultOpened
                    variant="filled"
                    style={{ borderRadius: "var(--mantine-radius-md)" }}
                    p="sm"
                    childrenOffset={8}
                  >
                    {libraryItems.map((item) => (
                      <NavLink
                        key={item.href}
                        component={Link}
                        href={item.href}
                        onClick={closeMobile}
                        label={item.label}
                        leftSection={<item.icon size={18} />}
                        active={pathname === item.href.split("?")[0]}
                        variant="filled"
                        color={pathname === item.href.split("?")[0] ? "cineSphereViolet" : undefined}
                        style={{ borderRadius: "var(--mantine-radius-md)" }}
                        p="sm"
                      />
                    ))}
                  </NavLink>
                </>
              )}
            </>
          ) : (
            <>
              {[...discoverItems, ...(isSignedIn ? [...socialItems, ...libraryItems] : [])].map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Tooltip key={item.href} label={item.label} position="right" offset={8}>
                    <NavLink
                      component={Link}
                      href={item.href}
                      onClick={closeMobile}
                      leftSection={<item.icon size={20} />}
                      active={isActive}
                      variant="filled"
                      color={isActive ? "cineSphereViolet" : undefined}
                      style={{ borderRadius: "var(--mantine-radius-md)" }}
                      p="sm"
                    />
                  </Tooltip>
                );
              })}
            </>
          )}
        </Stack>

        {desktopOpened && !isSignedIn && (
          <Box px="sm" pb="xs">
            <Stack gap="xs">
              <Button
                fullWidth
                variant="filled"
                color="violet"
                radius="xl"
                onClick={() => {
                  closeMobile();
                  openSignIn();
                }}
              >
                Sign In
              </Button>
              <Button
                fullWidth
                variant="outline"
                color="gray"
                radius="xl"
                component={Link}
                href="/auth/register"
                onClick={closeMobile}
              >
                Create Account
              </Button>
            </Stack>
          </Box>
        )}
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
            onClick={() => {
              closeMobile();
              openSignIn();
            }}
            style={{ borderRadius: "var(--mantine-radius-md)" }}
            p="sm"
          />
        )}
      </Box>

      {signInModal}
    </Stack>
  );
}

/* const discoveryHubLinks = [
  { label: "Genres", icon: Film, href: "/discover?tab=genres" },
  { label: "Studios", icon: Building2, href: "/discover?tab=studios" },
  { label: "Franchises", icon: Library, href: "/discover?tab=collections" },
  { label: "Universes", icon: Globe, href: "/discover?tab=universes" },
];

function DiscoveryHubGroup({
  desktopOpened,
  closeMobile,
  pathname,
}: {
  desktopOpened: boolean;
  closeMobile: () => void;
  pathname: string;
}) {
  if (!desktopOpened) {
    return (
      <Tooltip label="Browse" position="right" offset={8}>
        <NavLink
          component={Link}
          href="/discover"
          onClick={closeMobile}
          leftSection={<Compass size={20} />}
          variant="filled"
          style={{ borderRadius: "var(--mantine-radius-md)" }}
          p="sm"
        />
      </Tooltip>
    );
  }

  return (
    <NavLink
      label="Browse"
      leftSection={<Compass size={20} />}
      defaultOpened={false}
      variant="filled"
      style={{ borderRadius: "var(--mantine-radius-md)" }}
      p="sm"
      childrenOffset={8}
    >
      {discoveryHubLinks.map((item) => {
        const isActive = pathname === item.href;
        return (
          <NavLink
            key={item.href}
            component={Link}
            href={item.href}
            onClick={closeMobile}
            label={item.label}
            leftSection={<item.icon size={18} />}
            active={isActive}
            variant="filled"
            color={isActive ? "cineSphereViolet" : undefined}
            style={{ borderRadius: "var(--mantine-radius-md)" }}
            p="sm"
          />
        );
      })}
    </NavLink>
  );
} */
