import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { backendUrlMock } = vi.hoisted(() => ({ backendUrlMock: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("@/infrastructure/config/server-env", () => ({
  serverEnv: { authCookieName: "capstone_token" },
}));
vi.mock("@/infrastructure/http/backend-fetch", () => ({
  backendUrl: backendUrlMock,
}));

import { PATCH, POST } from "./route";

describe("PATCH /api/proxy/[...path]", () => {
  beforeEach(() => {
    backendUrlMock.mockReturnValue("http://backend.test/api/v1/users/me/photo");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("repassa multipart como bytes binários e injeta o Bearer do cookie", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ avatarUrl: "http://storage.test/avatar.png" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const bytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0xff, 0xfe]);
    const formData = new FormData();
    formData.append("file", new Blob([bytes], { type: "image/png" }), "avatar.png");

    const request = new NextRequest("http://localhost/api/proxy/v1/users/me/photo", {
      method: "PATCH",
      body: formData,
      headers: { Cookie: "capstone_token=jwt-token" },
    });

    const response = await PATCH(request, {
      params: Promise.resolve({ path: ["v1", "users", "me", "photo"] }),
    });

    expect(response.status).toBe(200);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url.toString()).toBe("http://backend.test/api/v1/users/me/photo");
    expect(init.method).toBe("PATCH");
    expect(init.body).toBeInstanceOf(ArrayBuffer);
    const forwarded = Array.from(new Uint8Array(init.body as ArrayBuffer));
    const sequence = Array.from(bytes);
    expect(
      forwarded.some((_, index) =>
        sequence.every((byte, offset) => forwarded[index + offset] === byte),
      ),
    ).toBe(true);

    const headers = init.headers as Headers;
    expect(headers.get("Authorization")).toBe("Bearer jwt-token");
    expect(headers.get("Content-Type")).toContain("multipart/form-data");
  });
});

describe("POST /api/proxy/[...path]", () => {
  beforeEach(() => {
    backendUrlMock.mockReturnValue("http://backend.test/api/v1/products/prod-1/images");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("repassa upload de imagens com o campo files e o Bearer do cookie", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ productId: "prod-1", images: [] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const bytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47]);
    const formData = new FormData();
    formData.append("files", new Blob([bytes], { type: "image/png" }), "frente.png");

    const request = new NextRequest("http://localhost/api/proxy/v1/products/prod-1/images", {
      method: "POST",
      body: formData,
      headers: { Cookie: "capstone_token=jwt-token" },
    });

    const response = await POST(request, {
      params: Promise.resolve({ path: ["v1", "products", "prod-1", "images"] }),
    });

    expect(response.status).toBe(200);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url.toString()).toBe("http://backend.test/api/v1/products/prod-1/images");
    expect(init.method).toBe("POST");
    expect(init.body).toBeInstanceOf(ArrayBuffer);

    const forwarded = new TextDecoder().decode(init.body as ArrayBuffer);
    expect(forwarded).toContain('name="files"');
    expect(forwarded).toContain("frente.png");

    const headers = init.headers as Headers;
    expect(headers.get("Authorization")).toBe("Bearer jwt-token");
    expect(headers.get("Content-Type")).toContain("multipart/form-data");
  });
});
