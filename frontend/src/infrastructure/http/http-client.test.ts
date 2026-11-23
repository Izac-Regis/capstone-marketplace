import { afterEach, describe, expect, it, vi } from "vitest";
import { FetchHttpClient } from "./http-client";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("FetchHttpClient", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("monta a URL com query params e injeta o Bearer token", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);

    const client = new FetchHttpClient({
      baseUrl: "http://api.test/api",
      getToken: () => "token-123",
    });

    const result = await client.get<{ ok: boolean }>("/v1/products", {
      query: { search: "mesa", page: 0, ignored: "" },
    });

    expect(result).toEqual({ ok: true });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("http://api.test/api/v1/products?search=mesa&page=0");

    const headers = init.headers as Headers;
    expect(headers.get("Authorization")).toBe("Bearer token-123");
    expect(headers.get("Accept")).toBe("application/json");
  });

  it("converte ErrorResponse em AppError tipado", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          jsonResponse({ code: "NOT_FOUND", message: "Produto não encontrado." }, 404),
        ),
    );

    const client = new FetchHttpClient({ baseUrl: "http://api.test/api" });

    await expect(client.get("/v1/products/x")).rejects.toMatchObject({
      kind: "not-found",
      status: 404,
      code: "NOT_FOUND",
      message: "Produto não encontrado.",
    });
  });

  it("retorna undefined quando o backend responde 204", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 204 })));

    const client = new FetchHttpClient({ baseUrl: "http://api.test/api" });

    await expect(client.delete("/v1/cart/items/1")).resolves.toBeUndefined();
  });

  it("envia FormData sem definir Content-Type manualmente", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);

    const client = new FetchHttpClient({ baseUrl: "http://api.test/api" });
    const formData = new FormData();
    formData.append("file", new File(["img"], "avatar.png", { type: "image/png" }));

    await client.patch("/v1/users/me/photo", { body: formData });

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(init.method).toBe("PATCH");
    expect(init.body).toBe(formData);
    expect((init.headers as Headers).get("Content-Type")).toBeNull();
  });

  it("converte falha de rede em AppError de network", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));

    const client = new FetchHttpClient({ baseUrl: "http://api.test/api" });

    await expect(client.get("/v1/products")).rejects.toMatchObject({
      kind: "network",
    });
  });
});
