import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { ProductDetailView } from "./product-detail-view";

vi.mock("@/presentation/viewmodels/use-session", () => ({
  useSession: () => ({ isAuthenticated: false, user: null }),
}));
vi.mock("@/presentation/viewmodels/use-add-to-cart", () => ({
  useAddToCart: () => ({ addToCart: async () => {}, isAdding: false, error: null, isSuccess: false, reset: () => {} }),
}));
vi.mock("@/presentation/viewmodels/use-product-favorite", () => ({
  useProductFavorite: () => ({ isFavorited: false, toggle: async () => {}, isToggling: false, error: null }),
}));
vi.mock("@/presentation/viewmodels/use-create-review", () => ({
  useCreateReview: () => ({ createReview: async () => ({}), isSubmitting: false, error: null, isSuccess: false, reset: () => {} }),
}));

describe("Página de detalhe do produto", () => {
  it("renderiza dados do produto e avaliações", () => {
    const html = renderToString(
      createElement(ProductDetailView, {
        product: {
          id: "prod-1",
          name: "Nike React Flyknit",
          description: "Tênis leve",
          price: 180,
          stock: 10,
          isActive: true,
          category: "Sports",
          images: [],
          seller: { id: "seller-1", name: "Loja Oficial" },
        },
        reviews: {
          content: [
            {
              id: "rev-1",
              productId: "prod-1",
              author: { id: "u1", name: "Maria" },
              rate: 5,
              comment: "Ótimo produto",
              relevant: 2,
              createdAt: "2026-01-01T00:00:00Z",
            },
          ],
          currentPage: 0,
          pageSize: 20,
          totalPages: 1,
          totalElements: 1,
        },
        reviewsUnavailable: false,
      }),
    );

    expect(html).toContain("Nike React Flyknit");
    expect(html).toContain("R$");
    expect(html).toContain("180,00");
    expect(html).toContain("Loja Oficial");
    expect(html).toContain("Avaliações");
    expect(html).toContain("Maria");
    expect(html).toContain("Ótimo produto");
    expect(html).toContain("Entre"); // ações autenticadas exigem login
  });

  it("indica produto inativo/sem estoque e estado sem avaliações", () => {
    const html = renderToString(
      createElement(ProductDetailView, {
        product: {
          id: "prod-2",
          name: "Produto Inativo",
          description: null,
          price: 50,
          stock: 0,
          isActive: false,
          images: [],
          seller: { id: "seller-2", name: "Loja" },
        },
        reviews: {
          content: [],
          currentPage: 0,
          pageSize: 20,
          totalPages: 0,
          totalElements: 0,
        },
        reviewsUnavailable: false,
      }),
    );

    expect(html).toContain("Produto inativo, indisponível para compra.");
    expect(html).toContain("Ainda não há avaliações para este produto.");
  });
});
