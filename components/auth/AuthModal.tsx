"use client";

import { Modal } from "@mantine/core";
import { SignIn } from "@clerk/nextjs";
import { useAuthModal } from "./useAuthModal";

export function AuthModal() {
  const { opened, close } = useAuthModal();

  return (
    <Modal
      opened={opened}
      onClose={close}
      title={null}
      padding={0}
      radius="lg"
      centered
      withCloseButton={false}
      overlayProps={{ blur: 8, backgroundOpacity: 0.6 }}
    >
      <SignIn
        routing="hash"
        signUpUrl="/auth/register"
        forceRedirectUrl="/"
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
            card: { boxShadow: "none" },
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
    </Modal>
  );
}
