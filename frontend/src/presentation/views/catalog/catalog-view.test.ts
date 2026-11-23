import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { ProductCard } from "./components/product-card";
import { CatalogHeader } from "./components/catalog-header";
import { CategoryCards } from "./components/category-cards";
import { FilterBar } from "./components/filter-bar";
import { SearchHistory } from "./components/search-history";

vi.mock("@/presentation/viewmodels/use-cart", () => ({
  useCartCount: () => 3,
}));

vi.mock("@/presentation/viewmodels/use-session", () => ({
  useSession: () => ({
    user: {
      id: "user-1",
      name: "Gabriel Silva",
      email: "gabriel@example.com",
      avatarUrl: "http://localhost:9000/marketplace-images/users/user-1/avatar.png",
    },
    isAuthenticated: true,
    isLoading: false,
  }),
}));

vi.mock("@/presentation/viewmodels/use-categories", () => ({
  useCategories: () => ({
    categories: [
      { id: "1", name: "Casa e Cozinha", slug: "casa-e-cozinha" },
      { id: "2", name: "Eletrônicos", slug: "eletronicos" },
      { id: "3", name: "Esporte e Lazer", slug: "esporte-e-lazer" },
      { id: "4", name: "Livros", slug: "livros" },
      { id: "5", name: "Moda", slug: "moda" },
    ],
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  }),
}));

describe("Componentes de Catálogo e Filtragem", () => {
  it("mostra no header da home a quantidade de itens do carrinho", () => {
    const html = renderToString(
      createElement(CatalogHeader, {
        search: "",
        onSearchChange: () => {},
        onOpenFilter: () => {},
      }),
    );

    expect(html).toContain("Meu carrinho");
    expect(html).toContain(">3</span>");
    expect(html).toContain("Foto de perfil de Gabriel Silva");
    expect(html).toContain(
      "http://localhost:9000/marketplace-images/users/user-1/avatar.png",
    );
  });

  it("renderiza o ProductCard com preço em BRL, título e badge de destaque", () => {
    const html = renderToString(
      createElement(ProductCard, {
        product: {
          id: "prod-1",
          name: "Tênis esportivo",
          description: "Confortável para corrida",
          price: 180,
          stock: 10,
          isActive: true,
          category: "Esporte e Lazer",
          images: [],
          seller: { id: "seller-1", name: "Loja Oficial" },
        },
      }),
    );

    expect(html).toContain("Tênis esportivo");
    expect(html).toContain("R$");
    expect(html).toContain("180,00");
    expect(html).toContain("Destaque");
    expect(html).toContain("Esporte e Lazer");
  });

  it("renderiza as categorias reais do backend", () => {
    const html = renderToString(
      createElement(CategoryCards, {
        selectedCategory: "Eletrônicos",
        onSelectCategory: () => {},
      }),
    );

    expect(html).toContain("Categorias");
    expect(html).toContain("Casa e Cozinha");
    expect(html).toContain("Eletrônicos");
    expect(html).toContain("Esporte e Lazer");
    expect(html).toContain("Livros");
    expect(html).toContain("Moda");
  });

  it("renderiza a barra de ordenação e filtros", () => {
    const html = renderToString(
      createElement(FilterBar, {
        sort: "-createdAt",
        onSortChange: () => {},
        onOpenFilter: () => {},
        activeFiltersCount: 2,
      }),
    );

    expect(html).toContain("Ordenar por:");
    expect(html).toContain("Filtros");
    expect(html).toContain("Mais recentes");
    expect(html).toContain("2");
  });

  it("renderiza o histórico de busca em português", () => {
    const html = renderToString(
      createElement(SearchHistory, {
        onSelectTerm: () => {},
      }),
    );

    expect(html).toContain("Histórico de busca");
    expect(html).toContain("Limpar");
    expect(html).toContain("Fone");
    expect(html).toContain("Notebook");
  });
});
