import type { Page } from "@/domain/entities/common";
import type {
  CreateProductInput,
  PatchProductInput,
  Product,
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
}
