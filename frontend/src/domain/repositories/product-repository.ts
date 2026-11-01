import type { Page } from "../entities/common";
import type {
  CreateProductInput,
  PatchProductInput,
  Product,
  ProductListQuery,
  ProductSummary,
  UpdateProductInput,
} from "../entities/product";

export interface ProductRepository {
  list(query?: ProductListQuery): Promise<Page<Product>>;
  getById(productId: string): Promise<Product>;

  // exigem papel SELLER
  create(input: CreateProductInput): Promise<ProductSummary>;
  update(productId: string, input: UpdateProductInput): Promise<ProductSummary>;
  patch(productId: string, input: PatchProductInput): Promise<ProductSummary>;
}
