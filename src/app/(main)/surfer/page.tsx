"use client";

import { Box } from "@mantine/core";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { MovieSurfer } from "@/components/home/MovieSurfer";

export default function SurferPage() {
  return (
    <Box>
      <Box px="md" maw={1200} mx="auto" pt="md">
        <Link
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            color: "var(--mantine-color-dimmed)",
            textDecoration: "none",
            fontSize: 14,
          }}
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>
      </Box>
      <MovieSurfer />
    </Box>
  );
}
