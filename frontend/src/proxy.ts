import { NextResponse, type NextRequest } from "next/server";

const AUTH_COOKIE_NAME = process.env.AUTH_COOKIE_NAME ?? "capstone_token";

const PROTECTED_PREFIXES = ["/cart", "/favorites", "/orders", "/account", "/seller"];

// só verifica a presença do cookie; o backend valida o JWT
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (!isProtected || request.cookies.has(AUTH_COOKIE_NAME)) {
    return NextResponse.next();
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("redirect", `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/cart/:path*",
    "/favorites/:path*",
    "/orders/:path*",
    "/account/:path*",
    "/seller/:path*",
  ],
};
