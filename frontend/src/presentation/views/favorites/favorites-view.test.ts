import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";

const mockRemove = vi.fn();

vi.mock("@/presentation/viewmodels/use-favorites", () => ({
  useFavorites: () => ({
    user: { id: "u1", name: "User", email: "u@test.com", roles: ["CONSUMER"] },
    isAuthenticated: true,
    isSessionLoading: false,
    favoritesPage: {
      content: [
        { productId: "prod-1", name: "Teclado RGB", price: 199.9, isActive: true },
        { productId: "prod-2", name: "Mouse", price: 59.0, isActive: false },
      ],
      currentPage: 0,
      pageSize: 20,
      totalPages: 1,
      totalElements: 2,
    },
    items: [
      { productId: "prod-1", name: "Teclado RGB", price: 199.9, isActive: true },
      { productId: "prod-2", name: "Mouse", price: 59.0, isActive: false },
    ],
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
    removeFavorite: mockRemove,
    removingId: null,
    isRemoving: false,
    removeError: null,
  }),
}));

import { FavoritesView } from "./favorites-view";

describe("Tela de produtos favoritos", () => {
  it("lista favoritos do usuário com ação de remoção e link para o produto", () => {
    const html = renderToString(createElement(FavoritesView));

    expect(html).toContain("Produtos favoritos");
    expect(html).toContain("Apenas você tem acesso a esta lista.");
    expect(html).toContain("Teclado RGB");
    expect(html).toContain("Mouse");
    expect(html).toContain('href="/products/prod-1"');
    expect(html).toContain('aria-label="Remover Teclado RGB dos favoritos"');
    expect(html).toContain("Ativo");
    expect(html).toContain("Inativo");
  });
});
