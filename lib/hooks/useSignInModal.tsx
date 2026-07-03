"use client";

import { useCallback, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { SignInModal } from "@/components/auth/SignInModal";

export function useSignInModal() {
  const [opened, setOpened] = useState(false);
  const { isSignedIn, isLoaded } = useAuth();

  const openSignIn = useCallback(() => {
    if (!isLoaded) return;
    if (isSignedIn) return;
    setOpened(true);
  }, [isLoaded, isSignedIn]);

  const closeSignIn = useCallback(() => {
    setOpened(false);
  }, []);

  const signInModal = <SignInModal opened={opened} onClose={closeSignIn} />;

  return { openSignIn, closeSignIn, signInModal, isSignedIn: isSignedIn ?? false, isLoaded };
}
