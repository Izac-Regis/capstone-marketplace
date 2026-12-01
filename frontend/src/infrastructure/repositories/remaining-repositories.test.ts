import { describe, expect, it, vi } from "vitest";
import type { HttpClient } from "../http/http-client";
import { HttpCategoryRepository } from "./http-category-repository";
import { HttpSellerApplicationRepository } from "./http-seller-application-repository";

describe("remaining http repositories", () => {
  it("HttpCategoryRepository chama GET /v1/categories", async () => {
    const http = { get: vi.fn().mockResolvedValue([]) } as unknown as HttpClient;
    const repo = new HttpCategoryRepository(http);
    await repo.list();
    expect(http.get).toHaveBeenCalledWith("/v1/categories");
  });

  it("HttpSellerApplicationRepository chama POST e GET /api/seller-application", async () => {
    const http = {
      post: vi.fn().mockResolvedValue({ id: "1" }),
      get: vi.fn().mockResolvedValue(null),
    } as unknown as HttpClient;
    const repo = new HttpSellerApplicationRepository(http);
    await repo.apply({ storeName: "Loja", description: "Desc" });
    await repo.getMine();
    expect(http.post).toHaveBeenCalledWith("/api/seller-application", {
      body: { storeName: "Loja", description: "Desc" },
    });
    expect(http.get).toHaveBeenCalledWith("/api/seller-application");
  });
});
