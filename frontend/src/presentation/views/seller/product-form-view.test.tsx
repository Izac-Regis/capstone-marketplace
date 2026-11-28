import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";

const mockUseProductForm = vi.fn();

vi.mock("@/presentation/viewmodels/use-session", () => ({
  useSession: () => ({
    user: {
      id: "seller-1",
      name: "Loja",
      email: "loja@test.com",
      role: "SELLER",
      createdAt: "2026-01-01T00:00:00Z",
    },
    isAuthenticated: true,
    isLoading: false,
  }),
}));

vi.mock("@/presentation/viewmodels/use-product-form", () => ({
  useProductForm: () => mockUseProductForm(),
}));

import { ProductFormView } from "./product-form-view";

const values = {
  name: "Camisa Polo",
  category: "camisas",
  price: 89.9,
  stock: 10,
  description: "Algodão nobre",
  images: [],
};

describe("Cadastro de produto", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseProductForm.mockReturnValue({
      form: {
        register: vi.fn(),
        watch: () => values,
        setValue: vi.fn(),
        formState: { errors: {} },
      },
      submitProduct: vi.fn(),
      isSubmitting: false,
      isSuccess: false,
      uploadedImageCount: 0,
      errorMessage: null,
      uploadRetry: null,
      retryUpload: vi.fn(),
      isRetrying: false,
      resetForm: vi.fn(),
    });
  });

  it("substitui o campo de URL por upload real de imagens", () => {
    const html = renderToString(createElement(ProductFormView));

    expect(html).toContain("Cadastrar Novo Produto");
    expect(html).toContain("Fotos do Produto");
    expect(html).toContain('type="file"');
    expect(html).toContain("multiple");
    expect(html).toContain("Arraste as fotos aqui");
    expect(html).not.toContain("URL da Imagem");
    expect(html).not.toContain("https://exemplo.com/fotos");
    expect(html).toContain('aria-roledescription="carrossel"');
    expect(html).toContain("Envie uma foto para ver a prévia");
  });

  it("mostra todas as fotos selecionadas no carrossel da prévia", () => {
    class TestURL extends URL {
      static createObjectURL(file: File) {
        return `blob:${file.name}`;
      }

      static revokeObjectURL() {}
    }

    vi.stubGlobal("window", {});
    vi.stubGlobal("URL", TestURL);

    const files = [
      new File(["frente"], "frente.png", { type: "image/png" }),
      new File(["costas"], "costas.png", { type: "image/png" }),
    ];

    mockUseProductForm.mockReturnValue({
      form: {
        register: vi.fn(),
        watch: () => ({ ...values, images: files }),
        setValue: vi.fn(),
        formState: { errors: {} },
      },
      submitProduct: vi.fn(),
      isSubmitting: false,
      isSuccess: false,
      uploadedImageCount: 0,
      errorMessage: null,
      uploadRetry: null,
      retryUpload: vi.fn(),
      isRetrying: false,
      resetForm: vi.fn(),
    });

    const html = renderToString(createElement(ProductFormView));

    expect(html).toContain('aria-label="Próxima foto"');
    expect(html).toContain('aria-label="Foto 1 de 2"');
    expect(html).toContain('aria-label="Ir para a foto 2 de 2"');
    expect(html).toContain('alt="Foto 1 de Camisa Polo"');
    expect(html).not.toContain('alt="Foto 2 de Camisa Polo"');
  });

  it("oferece nova tentativa quando o produto foi criado mas o upload falhou", () => {
    mockUseProductForm.mockReturnValue({
      form: {
        register: vi.fn(),
        watch: () => values,
        setValue: vi.fn(),
        formState: { errors: {} },
      },
      submitProduct: vi.fn(),
      isSubmitting: false,
      isSuccess: false,
      uploadedImageCount: 0,
      errorMessage:
        "O produto foi criado, mas as imagens não foram enviadas. Tente enviá-las novamente.",
      uploadRetry: { productId: "prod-1", files: [] },
      retryUpload: vi.fn(),
      isRetrying: false,
      resetForm: vi.fn(),
    });

    const html = renderToString(createElement(ProductFormView));

    expect(html).toContain("Tentar enviar imagens novamente");
    expect(html).toContain("O produto foi criado, mas as imagens não foram enviadas.");
  });

  it("confirma quantas fotos foram enviadas após a publicação", () => {
    mockUseProductForm.mockReturnValue({
      form: {
        register: vi.fn(),
        watch: () => values,
        setValue: vi.fn(),
        formState: { errors: {} },
      },
      submitProduct: vi.fn(),
      isSubmitting: false,
      isSuccess: true,
      uploadedImageCount: 2,
      errorMessage: null,
      uploadRetry: null,
      retryUpload: vi.fn(),
      isRetrying: false,
      resetForm: vi.fn(),
    });

    const html = renderToString(createElement(ProductFormView));

    expect(html).toContain("Produto publicado com sucesso!");
    expect(html).toContain("2 fotos foram enviadas.");
  });
});
