import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";

const mockOrdersState = {
  value: {
    user: { id: "buyer-1", name: "Comprador", email: "buyer@test.com", roles: ["CONSUMER"] } as {
      id: string;
      name: string;
      email: string;
      roles: string[];
    } | null,
    isAuthenticated: true,
    isSessionLoading: false,
    orders: [
      {
        id: "order-1",
        requestStatus: "CONFIRMED",
        paymentStatus: "APPROVED",
        itens: [
          {
            productId: "prod-1",
            sellerId: "seller-1",
            productNameSnapshot: "Teclado RGB",
            unitPriceSnapshot: 150,
            quantity: 2,
            subtotal: 300,
          },
        ],
        totalPrice: 300,
        createdAt: "2026-01-01T12:00:00Z",
      },
    ],
    pageData: null,
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  },
};

vi.mock("@/presentation/viewmodels/use-orders", () => ({
  useBuyerOrders: () => mockOrdersState.value,
  useBuyerOrderDetail: () => ({
    user: mockOrdersState.value.user,
    isAuthenticated: mockOrdersState.value.isAuthenticated,
    isSessionLoading: false,
    order: mockOrdersState.value.orders[0] ?? null,
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  }),
}));

import { OrdersView } from "./orders-view";

describe("Tela de pedidos do comprador", () => {
  it("lista pedidos confirmados com status e snapshot de itens", () => {
    const html = renderToString(createElement(OrdersView));

    expect(html).toContain("Meus pedidos");
    expect(html).toContain("Pedido #");
    expect(html).toContain("order-1");
    expect(html).toContain("CONFIRMED");
    expect(html).toContain("APPROVED");
    expect(html).toContain("Teclado RGB");
    expect(html).toContain("300,00");
    expect(html).toContain('href="/orders/order-1"');
  });

  it("exibe estado vazio quando não há pedidos", () => {
    mockOrdersState.value = { ...mockOrdersState.value, orders: [] };

    const html = renderToString(createElement(OrdersView));

    expect(html).toContain("Você ainda não tem pedidos");
  });
});
