import { describe, expect, it, vi } from "vitest";
import type { CreateProductFormValues } from "@/presentation/validation/product";
import {
  ImageUploadFailedError,
  submitProduct,
  type ProductSubmissionDeps,
} from "./product-submission";

const images = [
  new File(["frente"], "frente.png", { type: "image/png" }),
  new File(["costas"], "costas.jpg", { type: "image/jpeg" }),
];

const values: CreateProductFormValues = {
  name: "  Camisa Polo  ",
  category: "camisas",
  price: 89.9,
  stock: 15,
  description: "  Algodão nobre  ",
  images,
};

function makeDeps(overrides: Partial<ProductSubmissionDeps> = {}): ProductSubmissionDeps {
  return {
    createProduct: vi.fn().mockResolvedValue({
      id: "prod-1",
      name: "Camisa Polo",
      description: null,
      price: 89.9,
      stock: 15,
      isActive: true,
      sellerId: "seller-1",
    }),
    uploadImages: vi.fn().mockResolvedValue({
      productId: "prod-1",
      images: ["https://storage.test/frente.png", "https://storage.test/costas.jpg"],
    }),
    ...overrides,
  };
}

describe("submitProduct", () => {
  it("cria o produto e depois envia as imagens com o id retornado", async () => {
    const deps = makeDeps();

    const result = await submitProduct(values, deps);

    expect(deps.createProduct).toHaveBeenCalledWith({
      name: "Camisa Polo",
      description: "Algodão nobre",
      price: 89.9,
      stock: 15,
      category: "camisas",
    });
    expect(deps.createProduct).toHaveBeenCalledTimes(1);
    expect(deps.uploadImages).toHaveBeenCalledWith("prod-1", images);
    expect(result).toEqual({
      productId: "prod-1",
      images: ["https://storage.test/frente.png", "https://storage.test/costas.jpg"],
    });
  });

  it("não chama o upload quando nenhuma imagem foi selecionada", async () => {
    const deps = makeDeps();

    const result = await submitProduct({ ...values, images: [] }, deps);

    expect(deps.uploadImages).not.toHaveBeenCalled();
    expect(result).toEqual({ productId: "prod-1", images: [] });
  });

  it("transforma falha de upload em falha parcial com os arquivos para nova tentativa", async () => {
    const deps = makeDeps({
      uploadImages: vi.fn().mockRejectedValue(new Error("rede indisponível")),
    });

    expect.assertions(5);
    try {
      await submitProduct(values, deps);
    } catch (error) {
      expect(error).toBeInstanceOf(ImageUploadFailedError);
      expect(error).toMatchObject({
        productId: "prod-1",
        code: "IMAGE_UPLOAD_FAILED",
        kind: "unexpected",
      });
      expect((error as ImageUploadFailedError).files).toEqual(images);
      expect((error as ImageUploadFailedError).message).toContain(
        "O produto foi criado, mas as imagens não foram enviadas.",
      );
      expect(deps.createProduct).toHaveBeenCalledTimes(1);
    }
  });

  it("propaga falha no cadastro sem tentar upload", async () => {
    const deps = makeDeps({
      createProduct: vi.fn().mockRejectedValue(new Error("cadastro negado")),
    });

    await expect(submitProduct(values, deps)).rejects.toThrow("cadastro negado");
    expect(deps.uploadImages).not.toHaveBeenCalled();
  });
});
