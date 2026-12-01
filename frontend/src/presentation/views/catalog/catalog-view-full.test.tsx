import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import type { Product } from "@/domain/entities/product";

const state = vi.hoisted(() => ({
  filters: {
    search: "",
    category: null as string | null,
    minPrice: null as number | null,
    maxPrice: null as number | null,
    minRating: null as number | null,
    sort: "-createdAt",
    page: 1,
    pageSize: 12,
    isFilterModalOpen: false,
    isAnyFilterActive: false,
    setSearch: vi.fn(),
    setCategory: vi.fn(),
    setPriceRange: vi.fn(),
    setMinRating: vi.fn(),
    setSort: vi.fn(),
    setPage: vi.fn(),
    resetFilters: vi.fn(),
    openFilterModal: vi.fn(),
    closeFilterModal: vi.fn(),
  },
  catalog: {
    products: [] as Product[],
    currentPage: 1,
    totalPages: 1,
    totalElements: 0,
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  },
  categories: [] as Array<{ id: string; name: string; slug: string }>,
}));

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) =>
    createElement("a", { href }, children),
}));
vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => createElement("img", { alt: props.alt as string }),
}));
vi.mock("@/assets/logo-ns.png", () => ({ default: "/logo.png" }));
vi.mock("@/presentation/viewmodels/use-session", () => ({
  useSession: () => ({ user: null, isAuthenticated: false, isLoading: false }),
}));
vi.mock("@/presentation/viewmodels/use-cart", () => ({
  useCartCount: () => 0,
}));
vi.mock("@/presentation/viewmodels/use-product-filters", () => ({
  useProductFilters: () => state.filters,
}));
vi.mock("@/presentation/viewmodels/use-product-catalog", () => ({
  useProductCatalog: () => state.catalog,
}));
vi.mock("@/presentation/viewmodels/use-categories", () => ({
  useCategories: () => ({ categories: state.categories, isLoading: false, isError: false }),
}));

import { CatalogView } from "./catalog-view";
import { TopProductsBanner } from "./components/top-products-banner";

describe("CatalogView & TopProductsBanner", () => {
  it("TopProductsBanner retorna vazio sem categorias e renderiza até 3 picks com categorias", () => {
    state.categories = [];
    expect(renderToString(createElement(TopProductsBanner, { onCategoryQuickFilter: vi.fn() }))).toBe("");

    state.categories = [
      { id: "1", name: "Eletrônicos", slug: "eletronicos" },
      { id: "2", name: "Livros", slug: "livros" },
      { id: "3", name: "Moda", slug: "moda" },
    ];
    const html = renderToString(createElement(TopProductsBanner, { onCategoryQuickFilter: vi.fn() }));
    expect(html).toContain("Eletrônicos");
    expect(html).toContain("Livros");
    expect(html).toContain("Moda");
  });

  it("CatalogView renderiza loading, erro, vazio e lista paginada com filtros ativos", () => {
    state.catalog = { ...state.catalog, isLoading: true };
    expect(renderToString(createElement(CatalogView))).toBeTruthy();

    state.catalog = { ...state.catalog, isLoading: false, isError: true };
    expect(renderToString(createElement(CatalogView))).toBeTruthy();

    state.catalog = { ...state.catalog, isError: false, products: [], totalElements: 0 };
    state.filters = { ...state.filters, isAnyFilterActive: true, search: "fone", category: "Eletrônicos" };
    expect(renderToString(createElement(CatalogView))).toBeTruthy();

    state.catalog = {
      ...state.catalog,
      products: [
        {
          id: "p1",
          name: "Fone",
          description: "Sem fio",
          price: 100,
          stock: 5,
          isActive: true,
          images: [],
          category: "Eletrônicos",
          seller: { id: "s1", name: "Loja" },
          createdAt: "2026-01-01T00:00:00Z",
          ratingAverage: 4.5,
          ratingCount: 2,
        },
      ],
      currentPage: 1,
      totalPages: 2,
      totalElements: 15,
    };
    const listHtml = renderToString(createElement(CatalogView));
    expect(listHtml).toContain("Fone");
  });
});
