import "server-only";

function readNumber(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function readUrl(value: string | undefined, fallback: string): string {
  return (value ?? fallback).replace(/\/+$/, "");
}

export const serverEnv = {
  apiUrl: readUrl(
    process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL,
    "http://localhost:8080/api",
  ),
  authCookieName: process.env.AUTH_COOKIE_NAME ?? "capstone_token",
  authCookieMaxAge: readNumber(process.env.AUTH_COOKIE_MAX_AGE, 60 * 60 * 24),
  isProduction: process.env.NODE_ENV === "production",
} as const;
