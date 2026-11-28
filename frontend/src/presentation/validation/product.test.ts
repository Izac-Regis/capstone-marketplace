import { describe, expect, it } from "vitest";
import {
  createProductSchema,
  editProductSchema,
  MAX_IMAGE_FILE_SIZE_BYTES,
  updateProductSchema,
} from "./product";

function imageFile(name = "foto.png", type = "image/png", size = 1024): File {
  return new File([new Uint8Array(size)], name, { type });
}

describe("createProductSchema", () => {
  it("aceita dados válidos de cadastro com imagens", () => {
    const validData = {
      name: "Camisa Polo Algodão",
      category: "camisas",
      price: 89.9,
      stock: 15,
      description: "Camisa polo confeccionada em algodão nobre.",
      images: [imageFile("frente.png"), imageFile("costas.jpg", "image/jpeg")],
    };

    const result = createProductSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.images).toHaveLength(2);
    }
  });

  it("aceita cadastro sem descrição e sem imagens", () => {
    const minimalData = {
      name: "Tênis Esportivo Running",
      category: "calcados",
      price: 299.9,
      stock: 5,
    };

    const result = createProductSchema.safeParse(minimalData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.images).toEqual([]);
    }
  });

  it("rejeita nome menor que 3 caracteres", () => {
    const result = createProductSchema.safeParse({
      name: "Oi",
      category: "bones",
      price: 50,
      stock: 10,
    });

    expect(result.success).toBe(false);
  });

  it("rejeita preço zero ou negativo", () => {
    const resultZero = createProductSchema.safeParse({
      name: "Fone Bluetooth TWS",
      category: "eletronicos",
      price: 0,
      stock: 10,
    });
    expect(resultZero.success).toBe(false);

    const resultNegative = createProductSchema.safeParse({
      name: "Fone Bluetooth TWS",
      category: "eletronicos",
      price: -10,
      stock: 10,
    });
    expect(resultNegative.success).toBe(false);
  });

  it("rejeita estoque negativo ou fracionário", () => {
    const resultNegative = createProductSchema.safeParse({
      name: "Boné Trucker Preto",
      category: "bones",
      price: 45,
      stock: -1,
    });
    expect(resultNegative.success).toBe(false);

    const resultFloat = createProductSchema.safeParse({
      name: "Boné Trucker Preto",
      category: "bones",
      price: 45,
      stock: 3.5,
    });
    expect(resultFloat.success).toBe(false);
  });

  it("rejeita categoria vazia", () => {
    const result = createProductSchema.safeParse({
      name: "Boné Trucker Preto",
      category: "",
      price: 45,
      stock: 10,
    });
    expect(result.success).toBe(false);
  });

  it("rejeita mais de 10 imagens", () => {
    const result = createProductSchema.safeParse({
      name: "Camiseta Silk",
      category: "camisas",
      price: 60,
      stock: 10,
      images: Array.from({ length: 11 }, (_, index) => imageFile(`foto-${index}.png`)),
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(JSON.stringify(result.error.issues)).toContain("Envie no máximo 10 imagens.");
    }
  });

  it("rejeita formatos que não sejam JPEG, PNG ou WebP", () => {
    const result = createProductSchema.safeParse({
      name: "Camiseta Silk",
      category: "camisas",
      price: 60,
      stock: 10,
      images: [imageFile("animacao.gif", "image/gif")],
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(JSON.stringify(result.error.issues)).toContain("Use apenas imagens JPEG, PNG ou WebP.");
    }
  });

  it("rejeita arquivo vazio e maior que 5 MB", () => {
    const empty = createProductSchema.safeParse({
      name: "Camiseta Silk",
      category: "camisas",
      price: 60,
      stock: 10,
      images: [new File([], "vazia.png", { type: "image/png" })],
    });
    expect(empty.success).toBe(false);

    const tooLarge = createProductSchema.safeParse({
      name: "Camiseta Silk",
      category: "camisas",
      price: 60,
      stock: 10,
      images: [
        imageFile("grande.png", "image/png", MAX_IMAGE_FILE_SIZE_BYTES + 1),
      ],
    });
    expect(tooLarge.success).toBe(false);
    if (!tooLarge.success) {
      expect(JSON.stringify(tooLarge.error.issues)).toContain("Cada imagem deve ter no máximo 5 MB.");
    }
  });
});

describe("updateProductSchema", () => {
  it("aceita dados válidos de atualização incluindo status ativo", () => {
    const validData = {
      name: "Tênis Esportivo Atualizado",
      category: "calcados",
      price: 349.9,
      stock: 8,
      description: "Nova versão com amortecimento aprimorado.",
      isActive: true,
    };

    const result = updateProductSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it("aceita produto inativo", () => {
    const inactiveData = {
      name: "Tênis Fora de Linha",
      category: "calcados",
      price: 199.9,
      stock: 0,
      isActive: false,
    };

    const result = updateProductSchema.safeParse(inactiveData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.isActive).toBe(false);
    }
  });
});

describe("editProductSchema", () => {
  it("valida somente os campos aceitos na edição de um anúncio", () => {
    const result = editProductSchema.safeParse({
      name: "Teclado Mecânico RGB",
      description: "Switches táteis",
      price: 399.9,
      stock: 12,
      isActive: true,
    });

    expect(result.success).toBe(true);
  });

  it("rejeita preço zero e estoque negativo", () => {
    const result = editProductSchema.safeParse({
      name: "Teclado Mecânico RGB",
      price: 0,
      stock: -1,
      isActive: true,
    });

    expect(result.success).toBe(false);
  });

  it("não exige categoria nem imagens, que não são editáveis", () => {
    const result = editProductSchema.safeParse({
      name: "Teclado Mecânico RGB",
      price: 399.9,
      stock: 12,
      isActive: false,
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).not.toHaveProperty("category");
      expect(result.data).not.toHaveProperty("images");
    }
  });
});
