import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";
import "./globals.css";

import { ColorSchemeScript, MantineProvider } from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Geist_Mono, Instrument_Serif, Inter } from "next/font/google";

import { theme } from "@/lib/theme";
import { QueryProvider } from "@/components/providers/QueryProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
  preload: true,
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
  preload: true,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0a0a0f",
};

export const metadata: Metadata = {
  title: {
    default: "CineLinq — Your Cinema. Your Connection.",
    template: "%s — CineLinq",
  },
  description:
    "A movie-focused social platform. Discover, review, and discuss movies with fellow cinephiles.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const localization = {
    signIn: {
      start: {
        title: "Sign in to CineLinq",
        subtitle: "Welcome back",
      },
    },
  } as const;

  return (
    <html
      lang="en"
      className={`${inter.variable} ${instrumentSerif.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <ColorSchemeScript defaultColorScheme="dark" />
        <link
          rel="preconnect"
          href="https://discrete-monkey-27.clerk.accounts.dev"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://image.tmdb.org" />
      </head>
      <body suppressHydrationWarning>
        <ClerkProvider localization={localization}>
          <MantineProvider theme={theme} defaultColorScheme="dark">
            <Notifications
              position="top-right"
              zIndex={11_000}
              autoClose={6_000}
              limit={4}
            />
            <QueryProvider>
              {children}
            </QueryProvider>
          </MantineProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
