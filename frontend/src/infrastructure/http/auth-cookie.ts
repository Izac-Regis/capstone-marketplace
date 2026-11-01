import "server-only";

import type { NextResponse } from "next/server";
import { serverEnv } from "../config/server-env";

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: serverEnv.isProduction,
  path: "/",
};

export function setAuthCookie(response: NextResponse, token: string): void {
  response.cookies.set({
    ...cookieOptions,
    name: serverEnv.authCookieName,
    value: token,
    maxAge: serverEnv.authCookieMaxAge,
  });
}

export function clearAuthCookie(response: NextResponse): void {
  response.cookies.set({
    ...cookieOptions,
    name: serverEnv.authCookieName,
    value: "",
    maxAge: 0,
  });
}
