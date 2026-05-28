import type { ReactNode } from "react";
import { AppShellLayout } from "@/components/layout/AppShell";

export default function MainLayout({ children }: { children: ReactNode }) {
  return <AppShellLayout>{children}</AppShellLayout>;
}
