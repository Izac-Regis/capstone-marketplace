import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { SellerProductItem } from "./components/seller-product-item";

describe("Interface de inativação do vendedor", () => {
  const activeProduct = {
    id: "prod-1",
    name: "Teclado RGB",
    description: "Switch blue ABNT2",
    price: 250,
    stock: 10,
    isActive: true,
    category: "Periféricos",
    seller: { id: "seller-1", name: "Loja" },
  };

  it("exibe opção de inativação para produto ativo do vendedor", () => {
    const html = renderToString(
      createElement(SellerProductItem, {
        product: activeProduct,
        onInactivate: () => {},
        isInactivating: false,
      }),
    );

    expect(html).toContain("Teclado RGB");
    expect(html).toContain("Ativo");
    expect(html).toContain("Inativar");
    expect(html).toContain('aria-label="Inativar Teclado RGB"');
  });

  it("preserva exibição de produto inativo sem opção de inativação (registro mantido)", () => {
    const html = renderToString(
      createElement(SellerProductItem, {
        product: { ...activeProduct, isActive: false },
        onInactivate: () => {},
        isInactivating: false,
      }),
    );

    expect(html).toContain("Teclado RGB");
    expect(html).toContain("Inativo");
    expect(html).toContain("Produto inativo");
    expect(html).not.toContain(">Inativar<");
  });
});
