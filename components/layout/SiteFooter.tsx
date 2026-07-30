import { Box, Group, Text } from "@mantine/core";
import Link from "next/link";

const FOOTER_LINKS = [
  { label: "Home", href: "/" },
  { label: "Movies", href: "/movies" },
  { label: "TV Shows", href: "/tv" },
  { label: "Box Office", href: "/box-office" },
  { label: "Coming Soon", href: "/upcoming" },
  { label: "My List", href: "/library" },
  { label: "Search", href: "/search" },
];

export function SiteFooter() {
  return (
    <Box
      component="footer"
      px="var(--cine-gutter)"
      py={48}
      mt={64}
      style={{ borderTop: "1px solid var(--cine-hairline)" }}
    >
      <Box maw={1100} mx="auto">
        <Group gap="xl" mb="xl" wrap="wrap">
          {FOOTER_LINKS.map((link) => (
            <Text
              key={link.href}
              component={Link}
              href={link.href}
              size="sm"
              c="dimmed"
              style={{ textDecoration: "none" }}
            >
              {link.label}
            </Text>
          ))}
        </Group>

        <Text size="xs" c="dimmed" style={{ lineHeight: 1.8 }}>
          CineLinq is a personal catalogue browser. Metadata, artwork and
          trailers are provided by TMDB; playback is served by third-party
          sources and is not hosted or licensed here.
        </Text>
      </Box>
    </Box>
  );
}
