const requiredVars = [
  "DATABASE_URL",
  "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
  "CLERK_SECRET_KEY",
  "NEXT_PUBLIC_TMDB_API_KEY",
] as const;

export function validateEnv() {
  if (typeof process === "undefined") return;

  for (const key of requiredVars) {
    if (!process.env[key]) {
      throw new Error(
        `Missing required environment variable: ${key}\n` +
          `Check .env.example for the complete list of required variables.`,
      );
    }
  }

  const pk = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || "";
  if (pk.includes("_test_")) {
    console.warn(
      "[CineSphere] Clerk is using development keys. " +
        "Create a production application at https://dashboard.clerk.com and update keys before deploying.",
    );
  }
}
