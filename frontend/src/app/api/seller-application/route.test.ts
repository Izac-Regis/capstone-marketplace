import { beforeEach, describe, expect, it, vi } from "vitest";
import type { NextRequest } from "next/server";

vi.mock("server-only", () => ({}));

const mockCookiesGet = vi.fn();
const mockBackendFetch = vi.fn();

vi.mock("next/headers", () => ({
  cookies: async () => ({ get: mockCookiesGet }),
}));

vi.mock("@/infrastructure/http/backend-fetch", () => ({
  backendFetch: (...args: unknown[]) => mockBackendFetch(...args),
}));

import { GET, POST } from "./route";

function jsonReq(body: unknown, rejectJson = false): NextRequest {
  return {
    json: rejectJson ? () => Promise.reject(new Error("bad")) : () => Promise.resolve(body),
  } as unknown as NextRequest;
}

describe("api/seller-application route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("POST retorna 400 para payload inválido", async () => {
    const res = await POST(jsonReq(null, true));
    expect(res.status).toBe(400);
  });

  it("POST retorna 401 sem token", async () => {
    mockCookiesGet.mockReturnValue(undefined);
    const res = await POST(jsonReq({ storeName: "Minha Loja", description: "Desc" }));
    expect(res.status).toBe(401);
  });

  it("POST retorna 502 quando backendFetch falha", async () => {
    mockCookiesGet.mockReturnValue({ value: "tok" });
    mockBackendFetch.mockRejectedValue(new Error("network"));
    const res = await POST(jsonReq({ storeName: "Minha Loja", description: "Desc" }));
    expect(res.status).toBe(502);
  });

  it("POST repassa erro do backend (com e sem JSON)", async () => {
    mockCookiesGet.mockReturnValue({ value: "tok" });
    mockBackendFetch.mockResolvedValueOnce(
      new Response(JSON.stringify({ code: "CONFLICT", message: "já existe" }), { status: 409 }),
    );
    const r1 = await POST(jsonReq({ storeName: "Minha Loja", description: "Desc" }));
    expect(r1.status).toBe(409);

    mockBackendFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: () => Promise.reject(new Error("not json")),
    });
    const r2 = await POST(jsonReq({ storeName: "Minha Loja", description: "Desc" }));
    expect(r2.status).toBe(500);
  });

  it("POST retorna 201 no sucesso", async () => {
    mockCookiesGet.mockReturnValue({ value: "tok" });
    mockBackendFetch.mockResolvedValue(
      new Response(JSON.stringify({ id: "sa1", status: "PENDING" }), { status: 201 }),
    );
    const res = await POST(jsonReq({ storeName: "Minha Loja", description: "Desc" }));
    expect(res.status).toBe(201);
  });

  it("GET retorna 401 sem token, 502 no erro de rede, erro do backend e 200 no sucesso", async () => {
    mockCookiesGet.mockReturnValueOnce(undefined);
    expect((await GET()).status).toBe(401);

    mockCookiesGet.mockReturnValue({ value: "tok" });
    mockBackendFetch.mockRejectedValueOnce(new Error("net"));
    expect((await GET()).status).toBe(502);

    mockBackendFetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
      json: () => Promise.reject(new Error("no json")),
    });
    expect((await GET()).status).toBe(404);

    mockBackendFetch.mockResolvedValueOnce(
      new Response(JSON.stringify({ id: "sa1" }), { status: 200 }),
    );
    expect((await GET()).status).toBe(200);
  });
});
