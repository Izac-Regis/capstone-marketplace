import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { AppError } from "@/domain/errors/app-error";
import { renderToString } from "react-dom/server";
import { SellerOrderDetailView } from "./seller-order-detail-view";

const mockUseSellerOrderDetail = vi.fn();

vi.mock("@/presentation/viewmodels/use-orders", () => ({
  useSellerOrderDetail: () => mockUseSellerOrderDetail(),
}));

const seller = { id: "seller-1", name: "Loja A", email: "loja@test.com", role: "SELLER" };
const sellerOrder = {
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
};

describe("Tela de detalhe do pedido recebido pelo vendedor", () => {
  it("exige login quando não autenticado", () => {
    mockUseSellerOrderDetail.mockReturnValue({
      user: null,
      isAuthenticated: false,
      isSeller: false,
      isSessionLoading: false,
      order: null,
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });

    const html = renderToString(createElement(SellerOrderDetailView, { orderId: "order-101" }));
    expect(html).toContain("Acesso restrito");
    expect(html).toContain("Ir para login");
  });

  it("bloqueia acesso de usuário sem papel SELLER", () => {
    mockUseSellerOrderDetail.mockReturnValue({
      user: { ...seller, role: "CONSUMER" },
      isAuthenticated: true,
      isSeller: false,
      isSessionLoading: false,
      order: null,
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });

    const html = renderToString(createElement(SellerOrderDetailView, { orderId: "order-101" }));
    expect(html).toContain("Área exclusiva para vendedores");
  });

  it("exibe somente os itens e o subtotal do vendedor", () => {
    mockUseSellerOrderDetail.mockReturnValue({
      user: seller,
      isAuthenticated: true,
      isSeller: true,
      isSessionLoading: false,
      order: sellerOrder,
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });

    const html = renderToString(createElement(SellerOrderDetailView, { orderId: "order-101" })).replace(
      /<!-- -->/g,
      "",
    );
    expect(html).toContain("Pedido #order-101");
    expect(html).toContain("Teclado Mecânico");
    expect(html).toContain("2x");
    expect(html).toContain("150,00");
    expect(html).toContain("300,00");
    expect(html).toContain("Voltar aos pedidos recebidos");
    expect(html).not.toContain("Vendedor:");
  });

  it("exibe erro quando o pedido não pertence ao vendedor", () => {
    mockUseSellerOrderDetail.mockReturnValue({
      user: seller,
      isAuthenticated: true,
      isSeller: true,
      isSessionLoading: false,
      order: null,
      isLoading: false,
      isError: true,
      error: new AppError("not-found", "Pedido não encontrado", { code: "REQUEST_NOT_FOUND" }),
      refetch: vi.fn(),
    });

    const html = renderToString(createElement(SellerOrderDetailView, { orderId: "order-999" }));
    expect(html).toContain("O recurso solicitado não foi encontrado.");
    expect(html).toContain("Voltar aos pedidos recebidos");
  });
});
