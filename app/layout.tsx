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

export const metadata: Metadata = {
  title: "CineSphere — Your Cinema. Your Sphere.",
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
      </head>
      <body>
        <ClerkProvider>
          <MantineProvider theme={theme} defaultColorScheme="dark">
            <QueryProvider>
              {children}
            </QueryProvider>
          </MantineProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
