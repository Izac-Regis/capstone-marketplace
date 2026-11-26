import { beforeEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import type { BuyerOrder } from "@/domain/entities/order";

const order: BuyerOrder = {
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

const initialState = {
  user: { id: "buyer-1", name: "Comprador", email: "buyer@test.com", roles: ["CONSUMER"] } as {
    id: string;
    name: string;
    email: string;
    roles: string[];
  } | null,
  isAuthenticated: true,
  isSessionLoading: false,
  order,
  isLoading: false,
  isError: false,
  error: null,
  refetch: vi.fn(),
};

const mockDetailState: { value: typeof initialState } = { value: initialState };

vi.mock("@/presentation/viewmodels/use-orders", () => ({
  useBuyerOrderDetail: () => mockDetailState.value,
}));

import { OrderDetailView } from "./order-detail-view";

describe("Tela de detalhe do pedido do comprador", () => {
  beforeEach(() => {
    mockDetailState.value = initialState;
  });

  it("exibe data, status, itens com snapshot e total", () => {
    const html = renderToString(createElement(OrderDetailView, { orderId: "order-1" }));
    const text = html.replace(/<!-- -->/g, "");

    expect(text).toContain("Detalhes do pedido");
    expect(text).toContain("Pedido #order-1");
    expect(text).toContain("01/01/2026");
    expect(text).toContain("Status do pedido");
    expect(text).toContain("Confirmado");
    expect(text).toContain("Status do pagamento");
    expect(text).toContain("Aprovado");
    expect(text).not.toContain("CONFIRMED");
    expect(text).not.toContain("APPROVED");
    expect(html).toContain('alt="Teclado RGB"');
    expect(text).toContain("Teclado com switches mecânicos");
    expect(text).toContain("Categoria: Periféricos");
    expect(text).toContain("300,00");
    expect(text).toContain('href="/orders"');
  });

  it("exige autenticação para visualizar o detalhe", () => {
    mockDetailState.value = { ...mockDetailState.value, user: null, isAuthenticated: false };

    const html = renderToString(createElement(OrderDetailView, { orderId: "order-1" }));

    expect(html).toContain("Faça login para visualizar os detalhes do pedido.");
  });
});
