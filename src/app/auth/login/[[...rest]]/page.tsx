"use client";

import { Suspense } from "react";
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
      style={{ width: "100%", 
        // paddingLeft: "clamp(0px, 5vw, 30px)"
       }}
    >
      <SignIn
        path="/auth/login"
        signUpUrl="/auth/register"
        forceRedirectUrl={redirectUrl}
        appearance={clerkAppearance}
      />
    </motion.div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: 400 }} />}>
      <LoginForm />
    </Suspense>
  );
}
