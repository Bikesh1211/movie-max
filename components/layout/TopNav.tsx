"use client";

import { useAuth, useClerk, useUser } from "@clerk/nextjs";
import {
  ActionIcon,
  Avatar,
  Box,
  Burger,
  Button,
  Drawer,
  Group,
  Menu,
  Text,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { Bell, Bookmark, ChevronDown, LogOut, User, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback } from "react";
import { NavSearch } from "@/components/search/NavSearch";
import { useScrollStage } from "@/hooks/useScrollStage";
import { useSignInModal } from "@/lib/hooks/useSignInModal";

interface NavLink {
  label: string;
  href: string;
  requiresAuth?: boolean;
}

const NAV_LINKS: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "TV Shows", href: "/tv" },
  { label: "Movies", href: "/movies" },
  { label: "New & Popular", href: "/upcoming" },
  { label: "Box Office", href: "/box-office" },
  { label: "My List", href: "/library", requiresAuth: true },
];

/**
 * The primary navigation: a full-width header that floats over the
 * billboard and settles into an opaque bar as the page scrolls, so
 * artwork owns the top of the screen on arrival.
 *
 * It passes through a translucent, blurred stage on the way, which keeps
 * the transition legible over bright artwork — a straight cut from
 * transparent to solid reads as a flicker.
 */
export function TopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const stage = useScrollStage();
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const clerk = useClerk();
  const { openSignIn, signInModal } = useSignInModal();
  const [drawerOpened, { toggle: toggleDrawer, close: closeDrawer }] = useDisclosure(false);

  const isActive = useCallback(
    (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href)),
    [pathname],
  );

  const links = NAV_LINKS.filter((link) => !link.requiresAuth || isSignedIn);

  return (
    <>
      <Box component="header" className="cine-header" data-stage={stage}>
        <Group
          h="var(--cine-header-height)"
          px="var(--cine-gutter)"
          gap="lg"
          wrap="nowrap"
          justify="space-between"
        >
          <Group gap="xl" wrap="nowrap" style={{ minWidth: 0 }}>
            <Burger
              opened={drawerOpened}
              onClick={toggleDrawer}
              size="sm"
              color="white"
              hiddenFrom="md"
              aria-label="Open navigation"
            />

            <Text component={Link} href="/" aria-label="CineLinq home" className="cine-wordmark">
              CineLinq
            </Text>

            <Group gap="lg" wrap="nowrap" visibleFrom="md" component="nav">
              {links.map((link) => (
                <Text
                  key={link.href}
                  component={Link}
                  href={link.href}
                  size="sm"
                  className="cine-nav-link"
                  data-active={isActive(link.href) || undefined}
                  aria-current={isActive(link.href) ? "page" : undefined}
                >
                  {link.label}
                </Text>
              ))}
            </Group>
          </Group>

          <Group gap="sm" wrap="nowrap">
            <NavSearch />

            {isSignedIn ? (
              <>
                <ActionIcon
                  component={Link}
                  href="/notifications"
                  variant="subtle"
                  color="gray.0"
                  aria-label="Notifications"
                  visibleFrom="sm"
                >
                  <Bell size={20} />
                </ActionIcon>

                <Menu position="bottom-end" width={200} shadow="lg">
                  <Menu.Target>
                    <Group
                      component="button"
                      gap={6}
                      wrap="nowrap"
                      className="cine-profile-trigger"
                      aria-label="Account menu"
                    >
                      <Avatar
                        src={user?.imageUrl}
                        alt=""
                        size={32}
                        radius="sm"
                      >
                        <User size={16} />
                      </Avatar>
                      <ChevronDown size={14} aria-hidden />
                    </Group>
                  </Menu.Target>
                  <Menu.Dropdown>
                    <Menu.Item component={Link} href="/profile" leftSection={<User size={15} />}>
                      Profile
                    </Menu.Item>
                    <Menu.Item
                      component={Link}
                      href="/library"
                      leftSection={<Bookmark size={15} />}
                    >
                      My List
                    </Menu.Item>
                    <Menu.Divider />
                    <Menu.Item
                      leftSection={<LogOut size={15} />}
                      onClick={() => clerk.signOut(() => router.push("/"))}
                    >
                      Sign out
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              </>
            ) : (
              <Button size="sm" radius="sm" onClick={openSignIn}>
                Sign In
              </Button>
            )}
          </Group>
        </Group>
      </Box>

      <Drawer
        opened={drawerOpened}
        onClose={closeDrawer}
        size="72%"
        withCloseButton={false}
        hiddenFrom="md"
        styles={{ body: { padding: 0 } }}
      >
        <Group justify="space-between" p="md">
          <Text className="cine-wordmark">CineLinq</Text>
          <ActionIcon variant="subtle" onClick={closeDrawer} aria-label="Close navigation">
            <X size={20} />
          </ActionIcon>
        </Group>

        {links.map((link) => (
          <Text
            key={link.href}
            component={Link}
            href={link.href}
            onClick={closeDrawer}
            size="lg"
            fw={isActive(link.href) ? 700 : 500}
            display="block"
            px="md"
            py="sm"
            aria-current={isActive(link.href) ? "page" : undefined}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            {link.label}
          </Text>
        ))}
      </Drawer>

      {signInModal}
    </>
  );
}
