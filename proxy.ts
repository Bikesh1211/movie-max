import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPublicRoute = createRouteMatcher([
  "/auth/login(.*)",
  "/auth/register(.*)",
  "/auth/forgot-password(.*)",
  "/api/auth/webhooks/clerk(.*)",
  "/api/tmdb/image(.*)",
  "/api/movies(.*)",
  "/api/reels(.*)",
  "/api/person(.*)",
  "/api/quotes(.*)",
  "/api/predictions(.*)",
  "/api/search(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  if (isPublicRoute(req)) return;

  const session = await auth();
  if (!session.userId) {
    const loginUrl = new URL("/auth/login", req.url);
    loginUrl.searchParams.set("redirect_url", req.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
