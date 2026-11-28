import type { Page } from "../entities/common";
import type {
  CreateProductInput,
  PatchProductInput,
  Product,
  ProductImagesResult,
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
  uploadImages(productId: string, files: File[]): Promise<ProductImagesResult>;
  deleteImage(productId: string, imageUrl: string): Promise<ProductImagesResult>;
}
