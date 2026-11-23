import { beforeEach, describe, expect, it, vi } from "vitest";
import { CartUseCases } from "./cart-use-cases";
import type { CartRepository } from "@/domain/repositories/cart-repository";

describe("CartUseCases", () => {
  let repository: CartRepository;
  let useCases: CartUseCases;

  beforeEach(() => {
    repository = {
      get: vi.fn(),
      addItem: vi.fn(),
      updateItemQuantity: vi.fn(),
      removeItem: vi.fn(),
    };
    useCases = new CartUseCases(repository);
  });

  it("get: repassa a consulta do carrinho ao repositório", async () => {
    const cart = { id: "cart-1", userId: "buyer-1", items: [], totalPrice: 0 };
    vi.mocked(repository.get).mockResolvedValueOnce(cart);

    await expect(useCases.get()).resolves.toEqual(cart);

    expect(repository.get).toHaveBeenCalledOnce();
  });

  it("addItem: repassa produto e quantidade ao repositório", async () => {
    vi.mocked(repository.addItem).mockResolvedValueOnce({
      id: "cart-1",
      userId: "buyer-1",
      items: [],
      totalPrice: 0,
    });

    await useCases.addItem({ productId: "prod-1", quantity: 2 });

    expect(repository.addItem).toHaveBeenCalledWith({ productId: "prod-1", quantity: 2 });
  });

  it("updateItemQuantity: repassa productId e quantidade final ao repositório", async () => {
    vi.mocked(repository.updateItemQuantity).mockResolvedValueOnce({
      id: "cart-1",
      userId: "buyer-1",
      items: [],
      totalPrice: 0,
    });

    await useCases.updateItemQuantity("prod-1", { quantity: 4 });

    expect(repository.updateItemQuantity).toHaveBeenCalledWith("prod-1", { quantity: 4 });
  });

  it("removeItem: repassa a remoção ao repositório", async () => {
    vi.mocked(repository.removeItem).mockResolvedValueOnce(undefined);

    await useCases.removeItem("prod-1");

    expect(repository.removeItem).toHaveBeenCalledWith("prod-1");
  });
});
