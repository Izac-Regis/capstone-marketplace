import { describe, expect, it, vi } from "vitest";
import type { HttpClient } from "../http/http-client";
import { HttpProductRepository } from "./http-product-repository";

function createHttp(response: unknown) {
  const get = vi.fn().mockResolvedValue(response);
  const http = {
    get,
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  } as unknown as HttpClient;

  return { http, get };
}

const listResponse = {
  data: [
    {
      type: "products",
      id: "p1",
      attributes: {
        name: "Tênis Runner",
        description: null,
        price: 199.9,
        stock: 4,
        category: "Calçados",
        images: [],
        createdAt: "2026-01-01T00:00:00Z",
      },
      relationships: { seller: { data: { type: "users", id: "s1" } } },
    },
  ],
  meta: { totalItems: 1, totalPages: 1, currentPage: 1, pageSize: 12 },
  links: { self: "/v1/products?page[size]=12&page[number]=1" },
};

describe("HttpProductRepository", () => {
  it("envia a query no contrato JSON:API", async () => {
    const { http, get } = createHttp(listResponse);
    const repository = new HttpProductRepository(http);

    await repository.list({
      filters: { category: "calcados", minPrice: 50 },
      sort: "price",
      page: 2,
      size: 12,
    });

    expect(get).toHaveBeenCalledWith("/v1/products", {
      query: {
        "filter[category]": "calcados",
        "filter[minPrice]": 50,
        "page[number]": 2,
        "page[size]": 12,
        sort: "price",
      },
    });
  });

  it("não envia os parâmetros do contrato antigo", async () => {
    const { http, get } = createHttp(listResponse);
    const repository = new HttpProductRepository(http);

    await repository.list();

    const query = get.mock.calls[0]?.[1]?.query ?? {};

    expect(query).not.toHaveProperty("search");
    expect(query).not.toHaveProperty("page");
    expect(query).not.toHaveProperty("size");
    expect(query).not.toHaveProperty("sellerId");
  });

  it("mapeia a resposta JSON:API para o domínio", async () => {
    const { http } = createHttp(listResponse);
    const repository = new HttpProductRepository(http);

    const page = await repository.list();

    expect(page.items[0]).toMatchObject({
      id: "p1",
      name: "Tênis Runner",
      category: "Calçados",
      sellerId: "s1",
    });
    expect(page.totalItems).toBe(1);
    expect(page.currentPage).toBe(1);
  });
});
