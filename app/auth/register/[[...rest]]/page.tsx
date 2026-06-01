"use client";

import { Suspense } from "react";
import { Center, Paper, Text } from "@mantine/core";
import { useSearchParams } from "next/navigation";
import { SignUp } from "@clerk/nextjs";
import { motion } from "framer-motion";
import { clerkAppearance } from "@/lib/auth/appearance";

function RegisterForm() {
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect_url") || "/onboarding";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
    >
      <Center mb="lg">
        <Text c="dimmed" size="sm">Join the community</Text>
      </Center>

      <Paper p="lg" radius="lg" bg="var(--mantine-color-cineSphereDark-1)">
        <SignUp
          path="/auth/register"
          signInUrl="/auth/login"
          forceRedirectUrl={redirectUrl}
          appearance={clerkAppearance}
        />
      </Paper>
    </motion.div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <Paper p="lg" radius="lg" bg="var(--mantine-color-cineSphereDark-1)" style={{ minHeight: 400 }} />
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
