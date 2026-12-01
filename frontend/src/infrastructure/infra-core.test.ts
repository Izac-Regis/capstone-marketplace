import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mockCookiesGet = vi.fn();
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: mockCookiesGet }),
}));

import { publicEnv } from "./config/public-env";
import { backendFetch, backendUrl } from "./http/backend-fetch";
import { container } from "./container";
import { getServerContainer } from "./server-container";

describe("infrastructure core", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it("publicEnv expõe appUrl", () => {
    expect(publicEnv.appUrl).toBeTruthy();
  });

  it("backendUrl e backendFetch normalizam barra e chamam fetch", async () => {
    expect(backendUrl("/v1/ping")).toMatch(/\/v1\/ping$/);
    expect(backendUrl("v1/ping")).toMatch(/\/v1\/ping$/);

    const fetchMock = vi.fn().mockResolvedValue(new Response("ok"));
    vi.stubGlobal("fetch", fetchMock);
    await backendFetch("/v1/ping");
    expect(fetchMock).toHaveBeenCalledWith(expect.stringMatching(/\/v1\/ping$/), { cache: "no-store" });
  });

  it("container expõe todos os casos de uso", () => {
    expect(container.auth).toBeDefined();
    expect(container.products).toBeDefined();
    expect(container.categories).toBeDefined();
    expect(container.cart).toBeDefined();
    expect(container.favorites).toBeDefined();
    expect(container.orders).toBeDefined();
    expect(container.reviews).toBeDefined();
    expect(container.sellerApplication).toBeDefined();
    expect(container.adminSellerApplication).toBeDefined();
  });

  it("getServerContainer cria container com e sem cookie", async () => {
    mockCookiesGet.mockReturnValueOnce({ value: "jwt-123" });
    const sc1 = await getServerContainer();
    expect(sc1.products).toBeDefined();

    mockCookiesGet.mockReturnValueOnce(undefined);
    const sc2 = await getServerContainer();
    expect(sc2.orders).toBeDefined();
  });
});
