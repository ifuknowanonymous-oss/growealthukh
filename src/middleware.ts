import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Workaround for hosts (e.g. Hostinger) that strip the underscore from _next in HTML.
 * Browser then requests /next/... which 404s. Redirect /next/ -> /_next/ so chunks load.
 */
export function middleware(request: NextRequest) {
  const url = request.nextUrl;
  const pathname = url.pathname;

  if (pathname.startsWith("/next/")) {
    const newPath = "/_next/" + pathname.slice("/next/".length);
    return NextResponse.redirect(new URL(newPath + url.search, request.url), 302);
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/next/:path*",
};
