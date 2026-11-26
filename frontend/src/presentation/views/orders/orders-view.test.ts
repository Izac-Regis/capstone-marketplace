import { beforeEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import type { Page } from "@/domain/entities/common";
import type { BuyerOrder } from "@/domain/entities/order";

type MockState = {
  user: { id: string; name: string; email: string; roles: string[] } | null;
  isAuthenticated: boolean;
  isSessionLoading: boolean;
  orders: BuyerOrder[];
  pageData: Page<BuyerOrder> | null;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  refetch: () => void;
};

const buyerOrder: BuyerOrder = {
  id: "order-1",
  requestStatus: "CONFIRMED",
  paymentStatus: "APPROVED",
  itens: [
    {
      productId: "prod-1",
      sellerId: "seller-1",
      productNameSnapshot: "Teclado RGB",
      productDescriptionSnapshot: "Teclado com switches mecânicos",
      productImageUrlSnapshot: "https://cdn.example.com/teclado.png",
      productCategorySnapshot: "Periféricos",
      unitPriceSnapshot: 150,
      quantity: 2,
      subtotal: 300,
      snapshottedAt: "2026-01-01T12:00:00Z",
    },
  ],
  totalPrice: 300,
  createdAt: "2026-01-01T12:00:00Z",
};

const initialState: MockState = {
  user: { id: "buyer-1", name: "Comprador", email: "buyer@test.com", roles: ["CONSUMER"] },
  isAuthenticated: true,
  isSessionLoading: false,
  orders: [buyerOrder],
  pageData: null,
  isLoading: false,
  isError: false,
  error: null,
  refetch: vi.fn(),
};

const mockOrdersState: { value: MockState } = { value: initialState };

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
  beforeEach(() => {
    mockOrdersState.value = initialState;
  });

  it("lista pedidos confirmados com status e snapshot de itens", () => {
    const html = renderToString(createElement(OrdersView)).replace(/<!-- -->/g, "");

    expect(html).toContain("Meus pedidos");
    expect(html).toContain("Pedido #");
    expect(html).toContain("order-1");
    expect(html).toContain("Pedido: Confirmado");
    expect(html).toContain("Pagamento: Aprovado");
    expect(html).not.toContain("CONFIRMED");
    expect(html).not.toContain("APPROVED");
    expect(html).toContain("Teclado RGB");
    expect(html).toContain("Periféricos");
    expect(html).toContain("300,00");
    expect(html).toContain('href="/orders/order-1"');
  });

  it("exibe estado vazio quando não há pedidos", () => {
    mockOrdersState.value = { ...mockOrdersState.value, orders: [] };

    const html = renderToString(createElement(OrdersView));

    expect(html).toContain("Você ainda não tem pedidos");
  });

  it("exibe controles de paginação quando há mais de uma página", () => {
    mockOrdersState.value = {
      ...mockOrdersState.value,
      pageData: {
        content: [buyerOrder],
        currentPage: 0,
        pageSize: 20,
        totalPages: 3,
        totalElements: 45,
      },
    };

    const html = renderToString(createElement(OrdersView)).replace(/<!-- -->/g, "");

    expect(html).toContain("Página 1 de 3 (45 pedidos)");
    expect(html).toContain("Anterior");
    expect(html).toContain("Próxima");
  });
});
