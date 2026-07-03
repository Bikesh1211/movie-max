import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isAuthRequired = createRouteMatcher([
  "/library(.*)",
  "/profile(.*)",
  "/friends(.*)",
  "/messages(.*)",
  "/notifications(.*)",
  "/create(.*)",
  "/battles(.*)",
  "/watch-party(.*)",
  "/clips(.*)",
  "/surfer(.*)",
  "/collections(.*)",
  "/diary(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  if (!isAuthRequired(req)) return;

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
