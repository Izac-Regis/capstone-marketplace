import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";

const mockState = {
  value: {
    user: { id: "buyer-1", name: "Comprador", email: "buyer@test.com", roles: ["CONSUMER"] } as {
      id: string;
      name: string;
      email: string;
      roles: string[];
    } | null,
    isAuthenticated: true,
    isSessionLoading: false,
    items: [
      {
        productId: "prod-1",
        nameProduct: "Teclado RGB",
        sellerId: "seller-1",
        unitPrice: 150,
        quantity: 2,
        subtotal: 300,
      },
      {
        productId: "prod-2",
        nameProduct: "Mouse",
        sellerId: "seller-2",
        unitPrice: 80,
        quantity: 1,
        subtotal: 80,
      },
    ],
    totalPrice: 380,
    isCartLoading: false,
    isCartError: false,
    cartError: null as unknown,
    refetchCart: vi.fn(),
    confirmCheckout: vi.fn(),
    isConfirming: false,
    checkoutResult: null as unknown,
    checkoutError: null as unknown,
    resetCheckout: vi.fn(),
  },
};

vi.mock("@/presentation/viewmodels/use-checkout", () => ({
  useCheckout: () => mockState.value,
}));

import { CheckoutView } from "./checkout-view";

describe("Tela de revisão e confirmação de compra", () => {
  it("exibe itens agrupados por vendedor, forma de pagamento e botão de confirmar", () => {
    const html = renderToString(createElement(CheckoutView));

    expect(html).toContain("Revisão e confirmação da compra");
    expect(html).toContain("Forma de pagamento");
    expect(html).toContain("Cartão de crédito (simulado)");
    expect(html).toContain("Vendedor:");
    expect(html).toContain("seller-1");
    expect(html).toContain("seller-2");
    expect(html).toContain("Teclado RGB");
    expect(html).toContain("380,00");
    expect(html).toContain("Confirmar compra");
  });

  it("exibe feedback de sucesso com dados do pedido", () => {
    mockState.value = {
      ...mockState.value,
      checkoutResult: {
        id: "order-123",
        buyerId: "buyer-1",
        requestStatus: "CONFIRMED",
        paymentStatus: "APPROVED",
        simulatedPaymentMethod: "CREDIT_CARD_MOCK",
        items: [
          {
            productId: "prod-1",
            buyerId: "buyer-1",
            productNameSnapshot: "Teclado RGB",
            unitPriceSnapshot: 150,
            quantity: 2,
            subtotal: 300,
          },
        ],
        totalValue: 300,
        createdAt: "2026-01-01T12:00:00Z",
      },
    };

    const html = renderToString(createElement(CheckoutView));

    expect(html).toContain("Compra confirmada");
    expect(html).toContain("Pedido #");
    expect(html).toContain("order-123");
    expect(html).toContain("Pagamento aprovado");
    expect(html).toContain("Confirmado");
    expect(html).toContain("Aprovado");
    expect(html).toContain("Cartão de crédito (simulado)");
    expect(html).not.toContain("CREDIT_CARD_MOCK");
    expect(html).not.toContain("APPROVED");
    expect(html).toContain("Ver meus pedidos");
  });

  it("exibe feedback de falha preservando o carrinho", () => {
    mockState.value = {
      ...mockState.value,
      checkoutResult: null,
      checkoutError: {
        name: "AppError",
        kind: "conflict",
        code: "INSUFFICIENT_STOCK",
        message: "Estoque insuficiente para o produto: Teclado RGB",
      },
    };

    const html = renderToString(createElement(CheckoutView));

    expect(html).toContain("Não foi possível concluir a compra");
    expect(html).toContain("Seu carrinho foi preservado e nenhum estoque foi debitado.");
    expect(html).toContain("Revisar carrinho");
  });
});
