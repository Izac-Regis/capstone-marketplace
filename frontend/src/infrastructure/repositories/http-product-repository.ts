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
import type { HttpClient } from "../http/http-client";

export class HttpProductRepository implements ProductRepository {
  constructor(private readonly http: HttpClient) {}

  list(query: ProductListQuery = {}): Promise<Page<Product>> {
    return this.http.get<Page<Product>>("/v1/products", {
      query: {
        search: query.search,
        sellerId: query.sellerId,
        page: query.page,
        size: query.size,
        sort: query.sort,
      },
    });
  }

  getById(productId: string): Promise<Product> {
    return this.http.get<Product>(`/v1/products/${encodeURIComponent(productId)}`);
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
