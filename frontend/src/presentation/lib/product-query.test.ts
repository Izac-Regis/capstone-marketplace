import { describe, expect, it } from "vitest";
import {
  countActiveFilters,
  parseProductQuery,
  toProductSearchParams,
} from "./product-query";

describe("parseProductQuery", () => {
  it("lê filtros, ordenação e paginação", () => {
    const params = new URLSearchParams(
      "filter[name]=mesa&filter[category]=moveis&filter[minPrice]=10&filter[maxPrice]=100&sort=price&page[number]=2&page[size]=24",
    );

    expect(parseProductQuery(params)).toEqual({
      filters: { name: "mesa", category: "moveis", minPrice: 10, maxPrice: 100 },
      sort: "price",
      page: 2,
      size: 24,
    });
  });

  it("aplica os padrões e ignora valores inválidos", () => {
    const params = new URLSearchParams("sort=popularity&page[number]=0&page[size]=500");

    expect(parseProductQuery(params)).toEqual({
      filters: {},
      sort: "-createdAt",
      page: 1,
      size: 100,
    });
  });
});

describe("toProductSearchParams", () => {
  it("omite os valores padrão", () => {
    expect(toProductSearchParams({}).toString()).toBe("");
  });

  it("serializa os filtros e a página", () => {
    const params = toProductSearchParams({
      filters: { category: "moveis", minPrice: 10 },
      page: 2,
    });

    expect(params.get("filter[category]")).toBe("moveis");
    expect(params.get("filter[minPrice]")).toBe("10");
    expect(params.get("page[number]")).toBe("2");
    expect(params.get("sort")).toBeNull();
  });
});

describe("countActiveFilters", () => {
  it("conta somente filtros preenchidos", () => {
    expect(
      countActiveFilters({ filters: { category: "a", minPrice: 0, maxPrice: 10 } }),
    ).toBe(3);
    expect(countActiveFilters({ filters: { name: "   " } })).toBe(0);
  });
});
