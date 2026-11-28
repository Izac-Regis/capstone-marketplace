import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import type { Product } from "@/domain/entities/product";
import { EditProductModal } from "./edit-product-modal";

const product: Product = {
  id: "prod-1",
  name: "Teclado Mecânico RGB",
  description: "Switches táteis",
  price: 399,
  stock: 15,
  isActive: true,
  category: "Eletrônicos",
  images: ["https://exemplo.com/teclado.png"],
};

const baseProps = {
  product,
  images: product.images ?? [],
  onClose: () => {},
  onSubmit: vi.fn(async () => {}),
  isLoading: false,
  errorMessage: null,
  onUploadImages: vi.fn(async () => {}),
  onDeleteImage: vi.fn(async () => {}),
  isChangingImages: false,
  imageError: null,
};

describe("EditProductModal", () => {
  it("mostra os dados comercialmente editáveis do produto", () => {
    const html = renderToString(
      createElement(EditProductModal, { ...baseProps, isOpen: true }),
    );

    expect(html).toContain('role="dialog"');
    expect(html).toContain("Editar produto");
    expect(html).toContain("Teclado Mecânico RGB");
    expect(html).toContain("Valor de venda");
    expect(html).toContain("Estoque disponível");
    expect(html).toContain("Disponível para venda");
    expect(html).toContain('role="switch"');
    expect(html).toContain("Salvar alterações");
  });

  it("mostra a galeria com contador, upload e remoção de fotos", () => {
    const html = renderToString(
      createElement(EditProductModal, { ...baseProps, isOpen: true }),
    );

    expect(html).toMatch(/Fotos do anúncio \(<!-- -->1<!-- -->\/<!-- -->10<!-- -->\)/);
    expect(html).toContain('accept="image/jpeg,image/png,image/webp"');
    expect(html).toContain('aria-label="Remover foto 1"');
    expect(html).toContain("Categoria:");
    expect(html).toContain("Eletrônicos");
    expect(html).not.toContain("Categoria e foto são definidas no cadastro");
    expect(html).not.toContain("URL da Imagem");
  });

  it("exibe aviso quando o produto não possui fotos", () => {
    const html = renderToString(
      createElement(EditProductModal, {
        ...baseProps,
        isOpen: true,
        product: { ...product, images: [] },
        images: [],
      }),
    );

    expect(html).toContain("Nenhuma foto cadastrada");
  });

  it("exibe o erro recebido da API", () => {
    const html = renderToString(
      createElement(EditProductModal, {
        ...baseProps,
        isOpen: true,
        errorMessage: "Você não tem permissão para editar este produto.",
      }),
    );

    expect(html).toContain('role="alert"');
    expect(html).toContain("Você não tem permissão para editar este produto.");
  });

  it("não renderiza o diálogo quando fechado", () => {
    const html = renderToString(
      createElement(EditProductModal, { ...baseProps, isOpen: false }),
    );

    expect(html).toBe("");
  });
});
