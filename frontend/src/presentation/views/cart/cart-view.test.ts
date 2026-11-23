import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";

interface CartItemView {
  productId: string;
  nameProduct: string;
  sellerId: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

interface CartHookValue {
  user: { id: string; name: string; email: string; roles: string[] } | null;
  isAuthenticated: boolean;
  isSessionLoading: boolean;
  items: CartItemView[];
  totalPrice: number;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  refetch: () => Promise<unknown>;
  updateQuantity: (input: { productId: string; quantity: number }) => Promise<unknown>;
  updatingId: string | null;
  isUpdating: boolean;
  updateError: unknown;
  removeItem: (productId: string) => Promise<unknown>;
  removingId: string | null;
  isRemoving: boolean;
  removeError: unknown;
  checkout: () => Promise<unknown>;
  isCheckingOut: boolean;
  checkoutResult: unknown;
  checkoutError: unknown;
}

const mockUpdateQuantity = vi.fn().mockResolvedValue(undefined);
const mockRemoveItem = vi.fn().mockResolvedValue(undefined);
const mockCheckout = vi.fn().mockResolvedValue(undefined);

const mockState: { value: CartHookValue } = {
  value: {
    user: { id: "buyer-1", name: "Comprador", email: "buyer@test.com", roles: ["CONSUMER"] },
    isAuthenticated: true,
    isSessionLoading: false,
    items: [],
    totalPrice: 0,
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn().mockResolvedValue(undefined),
    updateQuantity: mockUpdateQuantity,
    updatingId: null,
    isUpdating: false,
    updateError: null,
    removeItem: mockRemoveItem,
    removingId: null,
    isRemoving: false,
    removeError: null,
    checkout: mockCheckout,
    isCheckingOut: false,
    checkoutResult: null,
    checkoutError: null,
  },
};

vi.mock("@/presentation/viewmodels/use-cart", () => ({
  useCart: () => mockState.value,
  cartQueryKey: ["cart"],
}));

import { CartView } from "./cart-view";

const items: CartItemView[] = [
  {
    productId: "prod-1",
    nameProduct: "Teclado RGB",
    sellerId: "seller-1",
    unitPrice: 20,
    quantity: 2,
    subtotal: 40,
  },
  {
    productId: "prod-2",
    nameProduct: "Mouse",
    sellerId: "seller-2",
    unitPrice: 20,
    quantity: 2,
    subtotal: 40,
  },
];

describe("Tela do carrinho", () => {
  it("lista itens agrupados por vendedor com total e ações de alterar/remover/finalizar", () => {
    mockState.value = { ...mockState.value, items, totalPrice: 80 };

    const html = renderToString(createElement(CartView));

    expect(html).toContain("Carrinho de compras");
    expect(html).toContain("Vendedor:");
    expect(html).toContain("seller-1");
    expect(html).toContain("seller-2");
    expect(html).toContain("Teclado RGB");
    expect(html).toContain("Mouse");
    expect(html).toContain('href="/products/prod-1"');
    expect(html).toContain("80,00");
    expect(html).toContain("Alterar");
    expect(html).toContain('aria-label="Remover Teclado RGB do carrinho"');
    expect(html).toContain("Finalizar compra");
  });

  it("mostra estado vazio quando o carrinho não tem itens", () => {
    mockState.value = { ...mockState.value, items: [], totalPrice: 0 };

    const html = renderToString(createElement(CartView));

    expect(html).toContain("Seu carrinho está vazio");
    expect(html).toContain("Explorar produtos");
    expect(html).not.toContain("Finalizar compra");
  });

  it("exige login para acessar o carrinho", () => {
    mockState.value = { ...mockState.value, user: null, isAuthenticated: false };

    const html = renderToString(createElement(CartView));

    expect(html).toContain("Acesso restrito");
    expect(html).toContain("Ir para login");
  });
});
