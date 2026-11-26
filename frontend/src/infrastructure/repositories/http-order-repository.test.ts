import { beforeEach, describe, expect, it, vi } from "vitest";
import type { BuyerOrder, CheckoutInput, CheckoutResult } from "@/domain/entities/order";
import type { HttpClient } from "../http/http-client";
import { HttpOrderRepository } from "./http-order-repository";

describe("HttpOrderRepository", () => {
  const input: CheckoutInput = { paymentMethod: "PIX", expectedTotal: 10 };
  const checkoutResult: CheckoutResult = {
    id: "order-1",
    buyerId: "buyer-1",
    requestStatus: "CONFIRMED",
    paymentStatus: "APPROVED",
    simulatedPaymentMethod: "PIX",
    items: [],
    totalValue: 10,
    createdAt: "2026-01-01T00:00:00Z",
  };
  const buyerOrder: BuyerOrder = {
    id: "order/1",
    requestStatus: "CONFIRMED",
    paymentStatus: "APPROVED",
    itens: [],
    totalPrice: 10,
    createdAt: "2026-01-01T00:00:00Z",
  };
  const emptyPage = { content: [], currentPage: 0, pageSize: 20, totalPages: 0, totalElements: 0 };
  let http: HttpClient;
  let repository: HttpOrderRepository;

  beforeEach(() => {
    http = {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    };
    repository = new HttpOrderRepository(http);
  });

  it("checkout: publica carrinho na rota de checkout", async () => {
    vi.mocked(http.post).mockResolvedValueOnce(checkoutResult);

    await repository.checkout(input);

    expect(http.post).toHaveBeenCalledWith("/v1/orders/checkout", { body: input });
  });

  it("listBuyerOrders e listSellerOrders: usam rotas específicas com paginação", async () => {
    vi.mocked(http.get).mockResolvedValueOnce(emptyPage);
    vi.mocked(http.get).mockResolvedValueOnce(emptyPage);

    await repository.listBuyerOrders(1, 10);
    await repository.listSellerOrders(2, 5);

    expect(http.get).toHaveBeenNthCalledWith(1, "/v1/orders", { query: { page: 1, size: 10 } });
    expect(http.get).toHaveBeenNthCalledWith(2, "/v1/orders/seller", {
      query: { page: 2, size: 5 },
    });
  });

  it("getBuyerOrder: codifica o identificador do pedido", async () => {
    vi.mocked(http.get).mockResolvedValueOnce(buyerOrder);

    await repository.getBuyerOrder("order/1");

    expect(http.get).toHaveBeenCalledWith("/v1/orders/order%2F1");
  });

  it("getSellerOrder: consulta a rota de detalhe do vendedor", async () => {
    const sellerOrder = {
      requestId: "order/1",
      requestDate: "2026-01-01T00:00:00Z",
      requestStatus: "CONFIRMED",
      paymentStatus: "APPROVED",
      sellerItems: [],
      sellerSubtotal: 10,
    };
    vi.mocked(http.get).mockResolvedValueOnce(sellerOrder);

    await expect(repository.getSellerOrder("order/1")).resolves.toEqual(sellerOrder);
    expect(http.get).toHaveBeenCalledWith("/v1/orders/seller/order%2F1");
  });
});
