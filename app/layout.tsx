import "@mantine/core/styles.css";
import "./globals.css";

import { ColorSchemeScript, MantineProvider } from "@mantine/core";
import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Geist_Mono, Instrument_Serif, Inter } from "next/font/google";

import { theme } from "@/lib/theme";
import { QueryProvider } from "@/components/providers/QueryProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "CineLinq — Your Cinema. Your Connection.",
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
        <link rel="preconnect" href="https://discrete-monkey-27.clerk.accounts.dev" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://discrete-monkey-27.clerk.accounts.dev" />
        <link rel="preconnect" href="https://vidsrc.to" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://www.2embed.cc" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://multiembed.mov" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://vidsrc.to" />
        <link rel="dns-prefetch" href="https://www.2embed.cc" />
        <link rel="dns-prefetch" href="https://multiembed.mov" />
      </head>
      <body suppressHydrationWarning>
        <ClerkProvider localization={localization}>
          <MantineProvider theme={theme} defaultColorScheme="dark" >
            <QueryProvider>
              {children}
            </QueryProvider>
          </MantineProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
