import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { SellerOrdersView } from "./seller-orders-view";

const mockUseSellerOrders = vi.fn();

vi.mock("@/presentation/viewmodels/use-orders", () => ({
  useSellerOrders: () => mockUseSellerOrders(),
}));

describe("Tela de pedidos recebidos pelo vendedor", () => {
  it("exige login quando não autenticado", () => {
    mockUseSellerOrders.mockReturnValue({
      user: null,
      isAuthenticated: false,
      isSeller: false,
      isSessionLoading: false,
      orders: [],
      pageData: null,
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });

    const html = renderToString(createElement(SellerOrdersView));
    expect(html).toContain("Acesso restrito");
    expect(html).toContain("Ir para login");
  });

  it("bloqueia acesso de usuário sem papel SELLER", () => {
    mockUseSellerOrders.mockReturnValue({
      user: { id: "buyer-1", name: "João", email: "joao@test.com", role: "CONSUMER" },
      isAuthenticated: true,
      isSeller: false,
      isSessionLoading: false,
      orders: [],
      pageData: null,
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });

    const html = renderToString(createElement(SellerOrdersView));
    expect(html).toContain("Área exclusiva para vendedores");
  });

  it("exibe pedidos recebidos com detalhamento dos itens do vendedor e subtotal isolado", () => {
    mockUseSellerOrders.mockReturnValue({
      user: { id: "seller-1", name: "Loja A", email: "loja@test.com", role: "SELLER" },
      isAuthenticated: true,
      isSeller: true,
      isSessionLoading: false,
      orders: [
        {
          requestId: "order-101",
          requestDate: "2026-01-10T12:00:00Z",
          requestStatus: "CONFIRMED",
          paymentStatus: "APPROVED",
          sellerItems: [
            {
              productId: "prod-1",
              productNameSnapshot: "Teclado Mecânico",
              quantity: 2,
              unitPriceSnapshot: 150,
              subtotal: 300,
            },
          ],
          sellerSubtotal: 300,
        },
      ],
      pageData: {
        content: [],
        currentPage: 0,
        pageSize: 20,
        totalPages: 1,
        totalElements: 1,
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });

    const html = renderToString(createElement(SellerOrdersView)).replace(/<!-- -->/g, "");
    expect(html).toContain("Pedidos recebidos");
    expect(html).toContain("Pedido #order-101");
    expect(html).toContain('href="/seller/orders/order-101"');
    expect(html).toContain("Teclado Mecânico");
    expect(html).toContain("Quantidade: 2");
    expect(html).toContain("Subtotal do vendedor no pedido");
    expect(html).toContain("300,00");
  });

  it("exibe estado vazio quando vendedor não possui pedidos", () => {
    mockUseSellerOrders.mockReturnValue({
      user: { id: "seller-1", name: "Loja A", email: "loja@test.com", role: "SELLER" },
      isAuthenticated: true,
      isSeller: true,
      isSessionLoading: false,
      orders: [],
      pageData: { content: [], currentPage: 0, pageSize: 20, totalPages: 0, totalElements: 0 },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });

    const html = renderToString(createElement(SellerOrdersView));
    expect(html).toContain("Você ainda não recebeu pedidos");
  });
});
