import { beforeEach, describe, expect, it, vi } from "vitest";
import { OrderUseCases } from "./order-use-cases";
import type { BuyerOrder, CheckoutInput, CheckoutResult } from "@/domain/entities/order";
import type { OrderRepository } from "@/domain/repositories/order-repository";

describe("OrderUseCases", () => {
  const input: CheckoutInput = { paymentMethod: "PIX" };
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
    id: "order-1",
    requestStatus: "CONFIRMED",
    paymentStatus: "APPROVED",
    itens: [],
    totalPrice: 10,
    createdAt: "2026-01-01T00:00:00Z",
  };
  const emptyPage = { content: [], currentPage: 0, pageSize: 20, totalPages: 0, totalElements: 0 };
  let repository: OrderRepository;
  let useCases: OrderUseCases;

  beforeEach(() => {
    repository = {
      checkout: vi.fn(),
      listBuyerOrders: vi.fn(),
      getBuyerOrder: vi.fn(),
      listSellerOrders: vi.fn(),
      getSellerOrder: vi.fn(),
    };
    useCases = new OrderUseCases(repository);
  });

  it("repassa checkout, listagens e detalhe ao repositório", async () => {
    vi.mocked(repository.checkout).mockResolvedValueOnce(checkoutResult);
    vi.mocked(repository.listBuyerOrders).mockResolvedValueOnce(emptyPage);
    vi.mocked(repository.getBuyerOrder).mockResolvedValueOnce(buyerOrder);
    vi.mocked(repository.getSellerOrder).mockResolvedValueOnce({
      requestId: "order-1",
      requestDate: "2026-01-01T00:00:00Z",
      requestStatus: "CONFIRMED",
      paymentStatus: "APPROVED",
      sellerItems: [],
      sellerSubtotal: 10,
    });
    vi.mocked(repository.listSellerOrders).mockResolvedValueOnce({
      ...emptyPage,
      content: [
        {
          requestId: "order-1",
          requestDate: "2026-01-01T00:00:00Z",
          requestStatus: "CONFIRMED",
          paymentStatus: "APPROVED",
          sellerItems: [],
          sellerSubtotal: 10,
        },
      ],
    });

    await useCases.checkout(input);
    await useCases.listBuyerOrders(1, 10);
    await useCases.getBuyerOrder("order-1");
    await useCases.listSellerOrders(2, 5);
    await useCases.getSellerOrder("order-1");

    expect(repository.checkout).toHaveBeenCalledWith(input);
    expect(repository.listBuyerOrders).toHaveBeenCalledWith(1, 10);
    expect(repository.getBuyerOrder).toHaveBeenCalledWith("order-1");
    expect(repository.listSellerOrders).toHaveBeenCalledWith(2, 5);
    expect(repository.getSellerOrder).toHaveBeenCalledWith("order-1");
  });
});
