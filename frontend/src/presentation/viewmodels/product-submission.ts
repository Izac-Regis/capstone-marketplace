import { AppError } from "@/domain/errors/app-error";
import type {
  CreateProductInput,
  ProductImagesResult,
  ProductSummary,
} from "@/domain/entities/product";
import type { CreateProductFormValues } from "@/presentation/validation/product";

export interface ProductSubmissionDeps {
  createProduct(input: CreateProductInput): Promise<ProductSummary>;
  uploadImages(productId: string, files: File[]): Promise<ProductImagesResult>;
}

export interface ProductSubmissionResult {
  productId: string;
  images: string[];
}

/**
 * Falha parcial: o produto já existe no catálogo, mas as imagens não foram
 * enviadas. Guardamos os arquivos para que a interface possa oferecer uma nova
 * tentativa sem obrigar o vendedor a preencher o formulário outra vez.
 */
export class ImageUploadFailedError extends AppError {
  readonly productId: string;
  readonly files: File[];

  constructor(productId: string, files: File[], cause: unknown) {
    super(
      "unexpected",
      "O produto foi criado, mas as imagens não foram enviadas. Tente enviá-las novamente.",
      { code: "IMAGE_UPLOAD_FAILED", cause },
    );
    this.productId = productId;
    this.files = files;
  }
}

export async function submitProduct(
  values: CreateProductFormValues,
  deps: ProductSubmissionDeps,
): Promise<ProductSubmissionResult> {
  const images = values.images ?? [];

  const created = await deps.createProduct({
    name: values.name.trim(),
    description: values.description?.trim() || null,
    price: Number(values.price),
    stock: Number(values.stock),
    // Mantido por compatibilidade com o formulário; o backend deriva sellerId
    // do token e não persiste categoria no cadastro.
    category: values.category,
  });

  if (images.length === 0) {
    return { productId: created.id, images: [] };
  }

  try {
    const upload = await deps.uploadImages(created.id, images);
    return { productId: created.id, images: upload.images };
  } catch (cause) {
    throw new ImageUploadFailedError(created.id, images, cause);
  }
}
