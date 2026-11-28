import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { ProductDetailView } from "./product-detail-view";

const mockUseSession = vi.fn<
  () => {
    isAuthenticated: boolean;
    user: { id: string; name: string; email: string; role: string } | null;
  }
>(() => ({ isAuthenticated: false, user: null }));

vi.mock("@/presentation/viewmodels/use-session", () => ({
  useSession: () => mockUseSession(),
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
vi.mock("@/presentation/viewmodels/use-review-relevance", () => ({
  useReviewRelevance: () => ({ toggleRelevance: async () => ({ reviewId: "rev-1", nextRelevant: true }), pendingReviewId: null, error: null, reset: () => {} }),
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
          images: ["/images/nike-frente.png", "/images/nike-costas.png"],
          seller: { id: "seller-1", name: "Loja Oficial" },
          ratingAverage: 4.5,
          ratingCount: 12,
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
              votedByUser: false,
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
    expect(html).toContain('aria-label="Nota 4,5 de 5"');
    expect(html).toContain("(12 avaliações)");
    expect(html).toContain('aria-label="Nota 5 de 5"');
    expect(html).not.toContain("Nota: 5/5");
    expect(html).toContain('aria-label="Fotos de Nike React Flyknit"');
    expect(html).toContain('aria-label="Próxima foto"');
    expect(html).toMatch(/1<!-- --> \/ <!-- -->2/);
    expect(html).toContain("nike-frente.png");
    expect(html).toContain("Entre"); // ações autenticadas exigem login
  });

  it("renderiza nota parcial com estrelas preenchidas e vazias", () => {
    const html = renderToString(
      createElement(ProductDetailView, {
        product: {
          id: "prod-3",
          name: "Produto",
          description: null,
          price: 10,
          stock: 1,
          isActive: true,
          images: [],
          seller: { id: "seller-1", name: "Loja" },
        },
        reviews: {
          content: [
            {
              id: "rev-2",
              productId: "prod-3",
              author: { id: "u1", name: "Ana" },
              rate: 3,
              comment: null,
              relevant: 0,
              votedByUser: false,
              createdAt: "2026-01-01T00:00:00Z",
            },
          ],
          currentPage: 0,
          pageSize: 20,
          totalPages: 1,
          totalElements: 1,
        },
      }),
    );

    expect(html).toContain('aria-label="Nota 3 de 5"');
    expect(html).toContain('data-rating="3.0"');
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

  it("exibe formulário de avaliação e botão de relevância quando autenticado", () => {
    mockUseSession.mockReturnValueOnce({
      isAuthenticated: true,
      user: { id: "u2", name: "Carlos", email: "carlos@test.com", role: "CONSUMER" },
    });

    const html = renderToString(
      createElement(ProductDetailView, {
        product: {
          id: "prod-1",
          name: "Teclado",
          description: "Mecânico",
          price: 250,
          stock: 5,
          isActive: true,
          images: [],
          seller: { id: "seller-1", name: "Loja" },
        },
        reviews: {
          content: [
            {
              id: "rev-1",
              productId: "prod-1",
              author: { id: "u1", name: "Maria" },
              rate: 5,
              comment: "Excelente",
              relevant: 1,
              votedByUser: false,
              createdAt: "2026-01-01T00:00:00Z",
            },
          ],
          currentPage: 0,
          pageSize: 20,
          totalPages: 1,
          totalElements: 1,
        },
      }),
    );

    expect(html).toContain("Escrever avaliação");
    expect(html).toContain("Marcar como relevante");
  });

  it("já exibe avaliação marcada como relevante pelo usuário autenticado", () => {
    mockUseSession.mockReturnValueOnce({
      isAuthenticated: true,
      user: { id: "u2", name: "Carlos", email: "carlos@test.com", role: "CONSUMER" },
    });

    const html = renderToString(
      createElement(ProductDetailView, {
        product: {
          id: "prod-1",
          name: "Teclado",
          description: null,
          price: 250,
          stock: 5,
          isActive: true,
          images: [],
          seller: { id: "seller-1", name: "Loja" },
        },
        reviews: {
          content: [
            {
              id: "rev-1",
              productId: "prod-1",
              author: { id: "u1", name: "Maria" },
              rate: 5,
              comment: "Excelente",
              relevant: 1,
              votedByUser: true,
              createdAt: "2026-01-01T00:00:00Z",
            },
          ],
          currentPage: 0,
          pageSize: 20,
          totalPages: 1,
          totalElements: 1,
        },
      }),
    );

    expect(html).toContain("Remover relevância");
    expect(html).not.toContain("Marcar como relevante");
  });
});
