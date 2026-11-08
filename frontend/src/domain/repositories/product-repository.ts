import type {
  CreateProductInput,
  PatchProductInput,
  ProductDetail,
  ProductListQuery,
  ProductPage,
  ProductSummary,
  UpdateProductInput,
} from "../entities/product";

export interface ProductRepository {
  list(query?: ProductListQuery): Promise<ProductPage>;
  getById(productId: string): Promise<ProductDetail>;

  // exigem papel SELLER
  create(input: CreateProductInput): Promise<ProductSummary>;
  update(productId: string, input: UpdateProductInput): Promise<ProductSummary>;
  patch(productId: string, input: PatchProductInput): Promise<ProductSummary>;
}
