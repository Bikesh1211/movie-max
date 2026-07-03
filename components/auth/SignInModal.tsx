"use client";

import { Modal } from "@mantine/core";
import { SignIn } from "@clerk/nextjs";
import { usePathname } from "next/navigation";
import { clerkAppearance } from "@/lib/auth/appearance";

interface SignInModalProps {
  opened: boolean;
  onClose: () => void;
}

export function SignInModal({ opened, onClose }: SignInModalProps) {
  const pathname = usePathname();

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      centered
      padding={0}
      withCloseButton={false}
      size="sm"
      styles={{
        content: {
          background: "transparent",
          boxShadow: "none",
        },
        overlay: {
          background: "rgba(0, 0, 0, 0.6)",
          backdropFilter: "blur(4px)",
        },
      }}
    >
      <SignIn
        appearance={clerkAppearance}
        fallbackRedirectUrl={pathname}
        signUpFallbackRedirectUrl={pathname}
      />
    </Modal>
  );
}
