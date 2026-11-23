import { describe, expect, it } from "vitest";
import { getCartItemCount } from "./cart";

describe("getCartItemCount", () => {
  it("retorna zero para um carrinho vazio", () => {
    expect(getCartItemCount([])).toBe(0);
  });

  it("soma as quantidades de todos os itens", () => {
    expect(
      getCartItemCount([
        {
          productId: "prod-1",
          nameProduct: "Camiseta",
          sellerId: "seller-1",
          unitPrice: 50,
          quantity: 2,
          subtotal: 100,
        },
        {
          productId: "prod-2",
          nameProduct: "Boné",
          sellerId: "seller-2",
          unitPrice: 30,
          quantity: 3,
          subtotal: 90,
        },
      ]),
    ).toBe(5);
  });
});
