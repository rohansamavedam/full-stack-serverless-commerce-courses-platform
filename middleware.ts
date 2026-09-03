// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SITE_FEATURES } from "@/config/siteFeatures";

const featureRoutes = [
  {
    enabled: SITE_FEATURES.coaching,
    paths: ["/consultation", "/api/coaching_checkout_sessions"],
  },
  {
    enabled: SITE_FEATURES.courses,
    paths: [
      "/courses",
      "/course-success",
      "/api/courses_checkout_sessions",
      "/api/get-checkout-session",
    ],
  },
  {
    enabled: SITE_FEATURES.events,
    paths: ["/events"],
  },
  {
    enabled: SITE_FEATURES.customerSignIn,
    paths: [
      "/signin-redirect",
      "/userdashboard",
      "/api/auth/signin",
      "/api/auth/callback",
    ],
  },
] as const;

const isPathOrChild = (pathname: string, route: string) =>
  pathname === route || pathname.startsWith(`${route}/`);

export function middleware(req: NextRequest) {
  const p = req.nextUrl.pathname;

  // Match /exclusive-videos and anything under it
  if (p === "/exclusive-videos" || p.startsWith("/exclusive-videos/")) {
    const url = req.nextUrl.clone();
    url.pathname = "/";              // send them to home
    return NextResponse.redirect(url, 301); // permanent redirect
  }

  const isDisabledRoute = featureRoutes.some(
    ({ enabled, paths }) =>
      !enabled && paths.some((route) => isPathOrChild(p, route))
  );

  if (isDisabledRoute) {
    const url = req.nextUrl.clone();
    url.pathname = "/";
    url.search = "";

    // A temporary redirect keeps a future revival from being stuck in caches.
    // Use 303 for retired POST endpoints so the follow-up request to home is GET.
    const status = req.method === "GET" || req.method === "HEAD" ? 307 : 303;
    return NextResponse.redirect(url, status);
  }

  return NextResponse.next();
}

// Limit middleware to the retired public experiences and their entry points.
export const config = {
  matcher: [
    "/exclusive-videos",
    "/exclusive-videos/:path*",
    "/consultation",
    "/consultation/:path*",
    "/courses",
    "/courses/:path*",
    "/course-success",
    "/events",
    "/events/:path*",
    "/signin-redirect",
    "/userdashboard",
    "/userdashboard/:path*",
    "/api/coaching_checkout_sessions",
    "/api/courses_checkout_sessions",
    "/api/get-checkout-session",
    "/api/auth/signin",
    "/api/auth/signin/:path*",
    "/api/auth/callback",
    "/api/auth/callback/:path*",
  ],
};
