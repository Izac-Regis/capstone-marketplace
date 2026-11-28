import { z } from "zod";

export const PRODUCT_CATEGORIES = [
  { id: "eletronicos", label: "Eletrônicos", description: "Smartphones, periféricos, gadgets" },
  { id: "camisas", label: "Camisas", description: "Camisetas, camisas e vestuário" },
  { id: "calcados", label: "Calçados", description: "Tênis, sapatos, sandálias" },
  { id: "bones", label: "Bonés", description: "Bonés, chapéus e gorros" },
  { id: "acessorios", label: "Acessórios", description: "Mochilas, carteiras, relógios" },
  { id: "outros", label: "Outros", description: "Demais variedades de produtos" },
] as const;

export type ProductCategoryId = (typeof PRODUCT_CATEGORIES)[number]["id"];

export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_IMAGE_FILE_SIZE_BYTES = 5 * 1024 * 1024;
export const MAX_PRODUCT_IMAGES = 10;

/**
 * Verificação estrutural em vez de `instanceof File` para continuar funcionando
 * em testes Node e em ambientes onde o construtor global não está disponível.
 */
function isImageFile(value: unknown): value is File {
  return (
    typeof value === "object" &&
    value !== null &&
    "size" in value &&
    "type" in value &&
    "arrayBuffer" in value &&
    typeof (value as File).size === "number" &&
    typeof (value as File).type === "string" &&
    typeof (value as File).arrayBuffer === "function"
  );
}

const imageFileSchema = z.custom<File>(isImageFile, {
  message: "Selecione arquivos de imagem válidos.",
});

const productImagesSchema = z
  .array(imageFileSchema)
  .max(MAX_PRODUCT_IMAGES, `Envie no máximo ${MAX_PRODUCT_IMAGES} imagens.`)
  .superRefine((files, ctx) => {
    files.forEach((file, index) => {
      if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
        ctx.addIssue({
          code: "custom",
          path: [index],
          message: "Use apenas imagens JPEG, PNG ou WebP.",
        });
      }

      if (file.size === 0) {
        ctx.addIssue({
          code: "custom",
          path: [index],
          message: "Não envie arquivos de imagem vazios.",
        });
      } else if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
        ctx.addIssue({
          code: "custom",
          path: [index],
          message: "Cada imagem deve ter no máximo 5 MB.",
        });
      }
    });
  });

export const createProductSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "O nome deve conter ao menos 3 caracteres")
    .max(120, "O nome não pode ultrapassar 120 caracteres"),
  category: z
    .string()
    .min(1, "Selecione a categoria do produto"),
  price: z
    .number({ message: "Informe um valor numérico válido" })
    .positive("O valor deve ser maior que zero"),
  stock: z
    .number({ message: "Informe a quantidade em estoque" })
    .int("O estoque precisa ser um número inteiro")
    .min(0, "O estoque não pode ser negativo"),
  description: z
    .string()
    .trim()
    .max(1000, "A descrição não pode ultrapassar 1000 caracteres")
    .optional()
    .or(z.literal("")),
  images: productImagesSchema.optional().default([]),
});

// Tipo de entrada do resolver: `images` é opcional no formulário e o schema
// aplica o valor padrão `[]` na saída.
export type CreateProductFormValues = z.input<typeof createProductSchema>;

export const updateProductSchema = createProductSchema.extend({
  isActive: z.boolean(),
});

export type UpdateProductFormValues = z.infer<typeof updateProductSchema>;

/**
 * Edição de um anúncio já publicado.
 *
 * O contrato de PUT /v1/products/{productId} aceita apenas dados comerciais e
 * status. Categoria e imagem não fazem parte desse contrato (a imagem é
 * gerenciada pelo endpoint de upload), por isso não aparecem no formulário de
 * edição — exibir campos que não seriam persistidos seria enganoso.
 */
export const editProductSchema = updateProductSchema.omit({
  category: true,
  images: true,
});

export type EditProductFormValues = z.infer<typeof editProductSchema>;
