"use client";

import { Suspense } from "react";
import { Center, Paper, Text } from "@mantine/core";
import { useSearchParams } from "next/navigation";
import { SignIn } from "@clerk/nextjs";
import { motion } from "framer-motion";
import { clerkAppearance } from "@/lib/auth/appearance";

function LoginForm() {
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect_url") || "/";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
    >
      <Center mb="lg">
        <Text c="dimmed" size="sm">Welcome back</Text>
      </Center>

      <Paper p="lg" radius="lg" bg="var(--mantine-color-cineSphereDark-1)">
        <SignIn
          path="/auth/login"
          signUpUrl="/auth/register"
          forceRedirectUrl={redirectUrl}
          appearance={clerkAppearance}
        />
      </Paper>
    </motion.div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <Paper p="lg" radius="lg" bg="var(--mantine-color-cineSphereDark-1)" style={{ minHeight: 400 }} />
      }
    >
      <LoginForm />
    </Suspense>
  );
}
