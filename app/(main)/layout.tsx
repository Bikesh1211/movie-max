import type { ReactNode } from "react";
import { AppShellLayout } from "@/components/layout/AppShell";
import { AuthModalProvider } from "@/components/auth/useAuthModal";
import { AuthModal } from "@/components/auth/AuthModal";

export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <AuthModalProvider>
      <AppShellLayout>{children}</AppShellLayout>
      <AuthModal />
    </AuthModalProvider>
  );
}
