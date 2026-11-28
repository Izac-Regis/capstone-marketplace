import type { Page } from "@/domain/entities/common";
import type {
  CreateProductInput,
  PatchProductInput,
  Product,
  ProductImagesResult,
  ProductListQuery,
  ProductSummary,
  UpdateProductInput,
} from "@/domain/entities/product";
import type { ProductRepository } from "@/domain/repositories/product-repository";

export class ProductUseCases {
  constructor(private readonly repository: ProductRepository) {}

  list(query?: ProductListQuery): Promise<Page<Product>> {
    return this.repository.list(query);
  }

  getById(productId: string): Promise<Product> {
    return this.repository.getById(productId);
  }

  create(input: CreateProductInput): Promise<ProductSummary> {
    return this.repository.create(input);
  }

  update(productId: string, input: UpdateProductInput): Promise<ProductSummary> {
    return this.repository.update(productId, input);
  }

  patch(productId: string, input: PatchProductInput): Promise<ProductSummary> {
    return this.repository.patch(productId, input);
  }

  uploadImages(productId: string, files: File[]): Promise<ProductImagesResult> {
    return this.repository.uploadImages(productId, files);
  }

  deleteImage(productId: string, imageUrl: string): Promise<ProductImagesResult> {
    return this.repository.deleteImage(productId, imageUrl);
  }
}
