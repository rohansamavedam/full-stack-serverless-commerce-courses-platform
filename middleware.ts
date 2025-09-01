// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const p = req.nextUrl.pathname;

  // Match /exclusive-videos and anything under it
  if (p === "/exclusive-videos" || p.startsWith("/exclusive-videos/")) {
    const url = req.nextUrl.clone();
    url.pathname = "/";              // send them to home
    return NextResponse.redirect(url, 301); // permanent redirect
  }

  return NextResponse.next();
}

// Limit middleware to just these routes
export const config = {
  matcher: ["/exclusive-videos", "/exclusive-videos/:path*"],
};
