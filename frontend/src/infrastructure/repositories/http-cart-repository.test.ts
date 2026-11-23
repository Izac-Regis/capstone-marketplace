import { beforeEach, describe, expect, it, vi } from "vitest";
import type { HttpClient } from "../http/http-client";
import { HttpCartRepository } from "./http-cart-repository";

describe("HttpCartRepository", () => {
  let http: HttpClient;
  let repository: HttpCartRepository;

  beforeEach(() => {
    http = {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    };
    repository = new HttpCartRepository(http);
  });

  it("get: consulta o carrinho ativo do usuário autenticado", async () => {
    const cart = {
      id: "cart-1",
      userId: "buyer-1",
      items: [],
      totalPrice: 0,
    };
    vi.mocked(http.get).mockResolvedValueOnce(cart);

    await expect(repository.get()).resolves.toEqual(cart);

    expect(http.get).toHaveBeenCalledWith("/v1/cart");
  });

  it("addItem: envia produto e quantidade ao endpoint de inclusão", async () => {
    vi.mocked(http.post).mockResolvedValueOnce({ id: "cart-1", userId: "buyer-1", items: [], totalPrice: 0 });

    await repository.addItem({ productId: "prod-1", quantity: 2 });

    expect(http.post).toHaveBeenCalledWith("/v1/cart/items", {
      body: { productId: "prod-1", quantity: 2 },
    });
  });

  it("updateItemQuantity: envia a quantidade final com productId codificado", async () => {
    vi.mocked(http.patch).mockResolvedValueOnce({ id: "cart-1", userId: "buyer-1", items: [], totalPrice: 0 });

    await repository.updateItemQuantity("prod/1", { quantity: 4 });

    expect(http.patch).toHaveBeenCalledWith("/v1/cart/items/prod%2F1", {
      body: { quantity: 4 },
    });
  });

  it("removeItem: remove o produto do carrinho com DELETE", async () => {
    vi.mocked(http.delete).mockResolvedValueOnce(undefined);

    await repository.removeItem("prod/1");

    expect(http.delete).toHaveBeenCalledWith("/v1/cart/items/prod%2F1");
  });
});
