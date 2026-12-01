import { describe, expect, it, vi } from "vitest";
import type { NextRequest } from "next/server";

vi.mock("next/server", () => ({
  NextResponse: {
    next: () => ({ type: "next" }),
    redirect: (url: URL) => ({ type: "redirect", location: url.toString() }),
  },
}));

import { config, proxy } from "./proxy";

function makeRequest(pathname: string, search = "", hasCookie = false): NextRequest {
  return {
    url: `http://localhost:3000${pathname}${search}`,
    nextUrl: { pathname, search },
    cookies: {
      has: (name: string) => name === "capstone_token" && hasCookie,
    },
  } as unknown as NextRequest;
}

describe("proxy", () => {
  it("permite rotas públicas sem cookie", () => {
    expect(proxy(makeRequest("/"))).toEqual({ type: "next" });
    expect(proxy(makeRequest("/products/123"))).toEqual({ type: "next" });
  });

  it("permite rotas protegidas quando cookie existe", () => {
    expect(proxy(makeRequest("/cart", "", true))).toEqual({ type: "next" });
    expect(proxy(makeRequest("/seller/products", "", true))).toEqual({ type: "next" });
  });

  it("redireciona para /login com redirect quando rota protegida não tem cookie", () => {
    expect(proxy(makeRequest("/orders", "?page=2", false))).toEqual({
      type: "redirect",
      location: "http://localhost:3000/login?redirect=%2Forders%3Fpage%3D2",
    });
    expect(proxy(makeRequest("/account/profile", "", false))).toEqual({
      type: "redirect",
      location: "http://localhost:3000/login?redirect=%2Faccount%2Fprofile",
    });
  });

  it("expõe matchers das rotas protegidas", () => {
    expect(config.matcher).toContain("/cart/:path*");
    expect(config.matcher).toContain("/seller/:path*");
  });
});
