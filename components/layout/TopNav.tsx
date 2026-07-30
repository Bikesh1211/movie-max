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
  TextInput,
} from "@mantine/core";
import { useDisclosure, useWindowScroll } from "@mantine/hooks";
import { Bell, ChevronDown, LogOut, Search as SearchIcon, User, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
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

/** Below this the header is transparent and floats over the billboard. */
const SOLID_AFTER = 64;

/**
 * The primary navigation: a full-width header that floats transparently
 * over the billboard and turns solid once the page scrolls, so artwork
 * owns the top of the screen on arrival.
 */
export function TopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [{ y }] = useWindowScroll();
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const clerk = useClerk();
  const { openSignIn, signInModal } = useSignInModal();
  const [drawerOpened, { toggle: toggleDrawer, close: closeDrawer }] = useDisclosure(false);

  const solid = y > SOLID_AFTER;

  const isActive = useCallback(
    (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href)),
    [pathname],
  );

  const links = NAV_LINKS.filter((link) => !link.requiresAuth || isSignedIn);

  return (
    <>
      <Box
        component="header"
        style={{
          position: "fixed",
          insetInline: 0,
          top: 0,
          zIndex: 200,
          transition: "background-color 320ms ease",
          background: solid
            ? "var(--cine-header-solid)"
            : "linear-gradient(to bottom, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.35) 50%, transparent 100%)",
        }}
      >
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

            <Text
              component={Link}
              href="/"
              aria-label="CineLinq home"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(22px, 2.4vw, 30px)",
                fontWeight: 700,
                letterSpacing: "-0.02em",
                lineHeight: 1,
                color: "var(--cine-accent)",
                textDecoration: "none",
                whiteSpace: "nowrap",
              }}
            >
              CineLinq
            </Text>

            <Group gap="lg" wrap="nowrap" visibleFrom="md" component="nav">
              {links.map((link) => (
                <Text
                  key={link.href}
                  component={Link}
                  href={link.href}
                  size="sm"
                  fw={isActive(link.href) ? 700 : 400}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  style={{
                    color: isActive(link.href) ? "white" : "rgba(255,255,255,0.72)",
                    textDecoration: "none",
                    whiteSpace: "nowrap",
                    transition: "color 160ms ease",
                  }}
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
                    <Group gap={6} wrap="nowrap" style={{ cursor: "pointer" }}>
                      <Avatar
                        src={user?.imageUrl}
                        alt={user?.firstName ?? "Profile"}
                        size={32}
                        radius="sm"
                      >
                        <User size={16} />
                      </Avatar>
                      <ChevronDown size={14} color="white" />
                    </Group>
                  </Menu.Target>
                  <Menu.Dropdown>
                    <Menu.Item
                      component={Link}
                      href="/profile"
                      leftSection={<User size={15} />}
                    >
                      Profile
                    </Menu.Item>
                    <Menu.Item
                      component={Link}
                      href="/library"
                      leftSection={<SearchIcon size={15} />}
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
          <Text style={{ fontFamily: "var(--font-display)", fontSize: 24, color: "var(--cine-accent)" }}>
            CineLinq
          </Text>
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

/** Collapsed to an icon until invoked, the way the rest of the chrome behaves. */
function NavSearch() {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (expanded) inputRef.current?.focus();
  }, [expanded]);

  const submit = useCallback(() => {
    const term = value.trim();
    if (!term) return;
    router.push(`/search?q=${encodeURIComponent(term)}`);
    setExpanded(false);
    setValue("");
  }, [router, value]);

  if (!expanded) {
    return (
      <ActionIcon
        variant="subtle"
        color="gray.0"
        aria-label="Search"
        onClick={() => setExpanded(true)}
      >
        <SearchIcon size={20} />
      </ActionIcon>
    );
  }

  return (
    <TextInput
      ref={inputRef}
      value={value}
      onChange={(event) => setValue(event.currentTarget.value)}
      onKeyDown={(event) => {
        if (event.key === "Enter") submit();
        if (event.key === "Escape") setExpanded(false);
      }}
      onBlur={() => !value && setExpanded(false)}
      placeholder="Titles, people, genres"
      aria-label="Search titles, people and genres"
      size="sm"
      leftSection={<SearchIcon size={16} />}
      styles={{
        root: { width: "clamp(160px, 26vw, 280px)" },
        input: {
          background: "rgba(0,0,0,0.75)",
          border: "1px solid rgba(255,255,255,0.55)",
          color: "white",
        },
      }}
    />
  );
}
