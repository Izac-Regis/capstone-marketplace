import { beforeEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { SellerProductItem } from "./components/seller-product-item";

const mockUseSellerProducts = vi.fn();

vi.mock("@/presentation/viewmodels/use-seller-products", () => ({
  useSellerProducts: () => mockUseSellerProducts(),
}));

import { SellerProductsView } from "./seller-products-view";

const activeProduct = {
  id: "prod-1",
  name: "Teclado RGB",
  description: "Switch blue ABNT2",
  price: 250,
  stock: 10,
  isActive: true,
  category: "Periféricos",
  images: ["https://exemplo.com/teclado.png"],
  seller: { id: "seller-1", name: "Loja" },
};

describe("Item de produto do vendedor", () => {
  it("oferece edição e inativação para produto ativo", () => {
    const html = renderToString(
      createElement(SellerProductItem, {
        product: activeProduct,
        onEdit: () => {},
        onInactivate: () => {},
        onActivate: () => {},
        isChangingStatus: false,
      }),
    );

    expect(html).toContain("Teclado RGB");
    expect(html).toContain("Ativo");
    expect(html).toContain('aria-label="Editar Teclado RGB"');
    expect(html).toContain('aria-label="Inativar Teclado RGB"');
  });

  it("oferece reativação para produto inativo", () => {
    const html = renderToString(
      createElement(SellerProductItem, {
        product: { ...activeProduct, isActive: false },
        onEdit: () => {},
        onInactivate: () => {},
        onActivate: () => {},
        isChangingStatus: false,
      }),
    );

    expect(html).toContain("Inativo");
    expect(html).toContain("Fora das buscas");
    expect(html).toContain('aria-label="Reativar Teclado RGB"');
    expect(html).not.toContain('aria-label="Inativar Teclado RGB"');
  });
});

describe("Painel de produtos do vendedor", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseSellerProducts.mockReturnValue({
      user: {
        id: "seller-1",
        name: "Loja",
        email: "loja@test.com",
        role: "SELLER",
        createdAt: "2026-01-01T00:00:00Z",
      },
      isSessionLoading: false,
      isSeller: true,
      products: [activeProduct],
      totalProducts: 1,
      isLoading: false,
      isFetching: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
      updateProduct: vi.fn(),
      isUpdating: false,
      updateError: null,
      resetUpdateState: vi.fn(),
      inactivate: vi.fn(),
      activate: vi.fn(),
      changingStatusId: null,
      statusError: null,
      resetStatusError: vi.fn(),
    });
  });

  it("oferece cadastro, busca e edição dos produtos", () => {
    const html = renderToString(createElement(SellerProductsView));

    expect(html).toContain("Meus produtos");
    expect(html).toContain('href="/seller/products/new"');
    expect(html).toContain("Novo produto");
    expect(html).toContain("Buscar produto por nome");
    expect(html).toContain('aria-label="Editar Teclado RGB"');
  });
});
