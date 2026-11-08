import { describe, expect, it } from "vitest";
import { buildProductQuery, toProductPage } from "./json-api";

describe("buildProductQuery", () => {
  it("usa os padrões do contrato", () => {
    expect(buildProductQuery()).toEqual({
      "page[number]": 1,
      "page[size]": 12,
      sort: "-createdAt",
    });
  });

  it("envia somente os parâmetros suportados", () => {
    expect(
      buildProductQuery({
        filters: { name: "mesa", category: "moveis", minPrice: 10, maxPrice: 100 },
        sort: "price",
        page: 2,
        size: 24,
      }),
    ).toEqual({
      "filter[name]": "mesa",
      "filter[category]": "moveis",
      "filter[minPrice]": 10,
      "filter[maxPrice]": 100,
      sort: "price",
      "page[number]": 2,
      "page[size]": 24,
    });
  });

  it("ignora filtros em branco", () => {
    expect(buildProductQuery({ filters: { name: "  ", category: "" } })).toEqual({
      "page[number]": 1,
      "page[size]": 12,
      sort: "-createdAt",
    });
  });
});

describe("toProductPage", () => {
  it("converte o envelope JSON:API para o domínio", () => {
    const page = toProductPage({
      data: [
        {
          type: "products",
          id: "p1",
          attributes: {
            name: "Tênis Runner",
            description: "Leve e confortável",
            price: 199.9,
            stock: 4,
            category: "Calçados",
            images: ["https://cdn.test/tenis.png"],
            createdAt: "2026-01-01T00:00:00Z",
          },
          relationships: { seller: { data: { type: "users", id: "s1" } } },
          links: { self: "/v1/products/p1" },
        },
      ],
      meta: { totalItems: 1, totalPages: 1, currentPage: 1, pageSize: 12 },
      links: {
        self: "/v1/products?page[size]=12&page[number]=1",
        first: "/v1/products?page[size]=12&page[number]=1",
        prev: null,
        next: null,
        last: "/v1/products?page[size]=12&page[number]=1",
      },
    });

    expect(page.items).toEqual([
      {
        id: "p1",
        name: "Tênis Runner",
        description: "Leve e confortável",
        price: 199.9,
        stock: 4,
        category: "Calçados",
        images: ["https://cdn.test/tenis.png"],
        createdAt: "2026-01-01T00:00:00Z",
        sellerId: "s1",
      },
    ]);
    expect(page.totalItems).toBe(1);
    expect(page.links.next).toBeNull();
  });

  it("tolera produto sem imagens e sem relacionamento de vendedor", () => {
    const page = toProductPage({
      data: [
        {
          type: "products",
          id: "p2",
          attributes: {
            name: "Cadeira",
            description: null,
            price: 90,
            stock: 1,
            category: null,
            images: [],
            createdAt: "2026-01-02T00:00:00Z",
          },
        },
      ],
      meta: { totalItems: 1, totalPages: 1, currentPage: 1, pageSize: 12 },
      links: { self: "/v1/products" },
    });

    expect(page.items[0]).toMatchObject({ images: [], sellerId: "" });
  });
});
