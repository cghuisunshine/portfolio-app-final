import { NextResponse } from "next/server";

import { auth0 } from "@/lib/auth0";

export async function proxy(request) {
  try {
    return await auth0.middleware(request);
  } catch (error) {
    // Clear potentially stale auth cookies and allow the request through.
    console.error("Auth0 middleware error", error);
    const response = NextResponse.next();
    response.cookies.delete("__session");
    // Clean up any transaction cookies created by Auth0 (prefixed with __txn_)
    for (const cookie of request.cookies.getAll()) {
      if (cookie.name.startsWith("__txn_")) {
        response.cookies.delete(cookie.name);
      }
    }
    return response;
  }
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
