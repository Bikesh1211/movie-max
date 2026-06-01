"use client";

import { Center, Paper, Text } from "@mantine/core";
import { SignIn } from "@clerk/nextjs";
import { motion } from "framer-motion";
import { clerkAppearance } from "@/lib/auth/appearance";

export default function ForgotPasswordPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
    >
      <Center mb="lg">
        <Text c="dimmed" size="sm">Reset your password</Text>
      </Center>

      <Paper p="lg" radius="lg" bg="var(--mantine-color-cineSphereDark-1)">
        <SignIn
          path="/auth/forgot-password"
          signUpUrl="/auth/register"
          appearance={clerkAppearance}
        />
      </Paper>
    </motion.div>
  );
}
