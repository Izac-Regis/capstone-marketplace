import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { ProductCard } from "./components/product-card";
import { CategoryCards } from "./components/category-cards";
import { FilterBar } from "./components/filter-bar";
import { SearchHistory } from "./components/search-history";

describe("Componentes de Catálogo e Filtragem (Figma)", () => {
  it("renderiza o ProductCard com preço, título e badge Featured", () => {
    const html = renderToString(
      createElement(ProductCard, {
        product: {
          id: "prod-1",
          name: "Nike React Flyknit",
          description: "Tênis esportivo",
          price: 180,
          stock: 10,
          isActive: true,
          category: "Sports",
          images: [],
          seller: { id: "seller-1", name: "Loja Oficial" },
        },
      }),
    );

    expect(html).toContain("Nike React Flyknit");
    expect(html).toContain("USD 180.00");
    expect(html).toContain("Featured");
    expect(html).toContain("Sports");
  });

  it("renderiza as 6 categorias coloridas do Figma 13", () => {
    const html = renderToString(
      createElement(CategoryCards, {
        selectedCategory: "gym",
        onSelectCategory: () => {},
      }),
    );

    expect(html).toContain("gym");
    expect(html).toContain("Beauty");
    expect(html).toContain("Gadgets");
    expect(html).toContain("Games");
    expect(html).toContain("Dine");
    expect(html).toContain("Sports");
  });

  it("renderiza a barra de ordenação e filtro do Figma 14", () => {
    const html = renderToString(
      createElement(FilterBar, {
        sort: "-createdAt",
        onSortChange: () => {},
        onOpenFilter: () => {},
        activeFiltersCount: 2,
      }),
    );

    expect(html).toContain("Sort By:");
    expect(html).toContain("Filter");
    expect(html).toContain("Popularity");
    expect(html).toContain("2");
  });

  it("renderiza os chips de histórico de busca do Figma 13", () => {
    const html = renderToString(
      createElement(SearchHistory, {
        onSelectTerm: () => {},
      }),
    );

    expect(html).toContain("Search History");
    expect(html).toContain("Nike React Flykit");
    expect(html).toContain("Bose Headphones");
    expect(html).toContain("Galaxy A9");
  });
});

