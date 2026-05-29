"use client";

import { Suspense } from "react";
import { Box, Center, Paper, Text, Title } from "@mantine/core";
import { useSearchParams } from "next/navigation";
import { SignUp } from "@clerk/nextjs";

function RegisterForm() {
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect_url") || "/onboarding";

  return (
    <Paper p="lg" radius="lg" style={{ background: "var(--mantine-color-cineSphereDark-1)" }}>
      <SignUp
        path="/auth/register"
        signInUrl="/auth/login"
        forceRedirectUrl={redirectUrl}
        appearance={{
          variables: {
            colorPrimary: "#7c3aed",
            colorBackground: "#12121a",
            colorText: "#f0f0f5",
            colorTextSecondary: "#9090a5",
            colorInputBackground: "#1a1a26",
            colorInputText: "#f0f0f5",
            borderRadius: "0.5rem",
            fontFamily: "Inter, system-ui, sans-serif",
            fontFamilyHeadings: '"Instrument Serif", Georgia, serif',
          },
          elements: {
            card: { boxShadow: "none", background: "transparent" },
            headerTitle: { fontFamily: '"Instrument Serif", Georgia, serif', fontSize: "1.5rem" },
            headerSubtitle: { color: "#9090a5" },
            socialButtonsBlockButton: {
              background: "#1a1a26",
              color: "#f0f0f5",
              border: "1px solid #2a2a3a",
              borderRadius: "0.5rem",
            },
            formFieldInput: {
              background: "#1a1a26",
              border: "1px solid #2a2a3a",
              color: "#f0f0f5",
              borderRadius: "0.5rem",
            },
            formFieldLabel: { color: "#f0f0f5" },
            formButtonPrimary: {
              background: "linear-gradient(135deg, #7c3aed, #ec4899)",
              borderRadius: "9999px",
              fontWeight: 600,
              letterSpacing: "0.02em",
            },
            footerActionLink: { color: "#7c3aed" },
            dividerLine: { background: "#2a2a3a" },
            dividerText: { color: "#606075" },
          },
        }}
      />
    </Paper>
  );
}

export default function RegisterPage() {
  return (
    <Box maw={480} mx="auto" py="xl" px="md">
      <Center mb="xl">
        <div style={{ textAlign: "center" }}>
          <Title order={1} style={{ fontFamily: "var(--font-display)", fontSize: 36 }}>
            CineSphere
          </Title>
          <Text c="dimmed" mt={4}>Join the community</Text>
        </div>
      </Center>

      <Suspense fallback={
        <Paper p="lg" radius="lg" style={{ background: "var(--mantine-color-cineSphereDark-1)", minHeight: 400 }} />
      }>
        <RegisterForm />
      </Suspense>
    </Box>
  );
}
