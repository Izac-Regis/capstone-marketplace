import type {
  CreateProductInput,
  PatchProductInput,
  ProductDetail,
  ProductListQuery,
  ProductPage,
  ProductSummary,
  UpdateProductInput,
} from "@/domain/entities/product";
import type { ProductRepository } from "@/domain/repositories/product-repository";
import type { HttpClient } from "../http/http-client";
import {
  buildProductQuery,
  toProductPage,
  type JsonApiListResponse,
  type ProductAttributes,
  type ProductRelationships,
} from "../http/json-api";

export class HttpProductRepository implements ProductRepository {
  constructor(private readonly http: HttpClient) {}

  async list(query: ProductListQuery = {}): Promise<ProductPage> {
    const response = await this.http.get<
      JsonApiListResponse<ProductAttributes, ProductRelationships>
    >("/v1/products", { query: buildProductQuery(query) });

    return toProductPage(response);
  }

  getById(productId: string): Promise<ProductDetail> {
    return this.http.get<ProductDetail>(`/v1/products/${encodeURIComponent(productId)}`);
  }

  create(input: CreateProductInput): Promise<ProductSummary> {
    return this.http.post<ProductSummary>("/v1/products", { body: input });
  }

  update(productId: string, input: UpdateProductInput): Promise<ProductSummary> {
    return this.http.put<ProductSummary>(`/v1/products/${encodeURIComponent(productId)}`, {
      body: input,
    });
  }

  patch(productId: string, input: PatchProductInput): Promise<ProductSummary> {
    return this.http.patch<ProductSummary>(`/v1/products/${encodeURIComponent(productId)}`, {
      body: input,
    });
  }
}
