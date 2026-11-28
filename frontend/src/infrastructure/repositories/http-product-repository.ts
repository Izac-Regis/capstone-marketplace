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
import type { HttpClient } from "../http/http-client";

interface JsonApiProductResource {
  id: string;
  type: string;
  attributes: {
    name: string;
    description: string | null;
    price: number;
    stock: number;
    category?: string;
    images?: string[];
    createdAt?: string;
    ratingAverage?: number | null;
    ratingCount?: number | null;
  };
  relationships?: {
    seller?: {
      data?: {
        id: string;
        type: string;
      };
    };
  };
}

interface JsonApiProductListResponse {
  data: JsonApiProductResource[];
  meta?: {
    totalItems: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  };
}

interface ProductDetailApiResponse {
  id: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  isActive?: boolean;
  active?: boolean;
  category?: string;
  images?: string[];
  createdAt?: string;
  seller?: { id: string; name: string } | null;
  ratingAverage?: number | null;
  ratingCount?: number | null;
}

export class HttpProductRepository implements ProductRepository {
  constructor(private readonly http: HttpClient) {}

  async list(query: ProductListQuery = {}): Promise<Page<Product>> {
    const queryParams: Record<string, string | number | boolean | null | undefined> = {};

    const nameFilter = query.name ?? query.search;
    if (nameFilter && nameFilter.trim()) {
      queryParams["filter[name]"] = nameFilter.trim();
    }
    if (query.category && query.category.trim()) {
      queryParams["filter[category]"] = query.category.trim();
    }
    if (query.sellerId && query.sellerId.trim()) {
      queryParams["filter[sellerId]"] = query.sellerId.trim();
    }
    if (query.minPrice !== undefined && query.minPrice !== null) {
      queryParams["filter[minPrice]"] = query.minPrice;
    }
    if (query.maxPrice !== undefined && query.maxPrice !== null) {
      queryParams["filter[maxPrice]"] = query.maxPrice;
    }
    if (query.minRating !== undefined && query.minRating !== null) {
      queryParams["filter[minRating]"] = query.minRating;
    }
    if (query.sort && query.sort.trim()) {
      queryParams["sort"] = query.sort.trim();
    }
    if (query.page !== undefined && query.page !== null) {
      queryParams["page[number]"] = Math.max(1, query.page);
    }
    if (query.size !== undefined && query.size !== null) {
      queryParams["page[size]"] = query.size;
    }

    const response = await this.http.get<JsonApiProductListResponse | Page<Product>>("/v1/products", {
      query: queryParams,
    });

    // Se a resposta vier no formato JSON:API com data[] e meta
    if ("data" in response && Array.isArray(response.data)) {
      const content: Product[] = response.data.map((item) => ({
        id: item.id,
        name: item.attributes.name,
        description: item.attributes.description,
        price: item.attributes.price,
        stock: item.attributes.stock,
        isActive: true,
        category: item.attributes.category,
        images: item.attributes.images ?? [],
        createdAt: item.attributes.createdAt,
        ratingAverage: item.attributes.ratingAverage ?? null,
        ratingCount: item.attributes.ratingCount ?? 0,
        seller: {
          id: item.relationships?.seller?.data?.id ?? "",
          name: "",
        },
      }));

      return {
        content,
        currentPage: response.meta?.currentPage ?? 1,
        pageSize: response.meta?.pageSize ?? content.length,
        totalPages: response.meta?.totalPages ?? 1,
        totalElements: response.meta?.totalItems ?? content.length,
      };
    }

    // Fallback para caso venha como Page<Product> direto
    return response as Page<Product>;
  }

  async getById(productId: string): Promise<Product> {
    const response = await this.http.get<ProductDetailApiResponse>(
      `/v1/products/${encodeURIComponent(productId)}`,
    );

    return {
      id: response.id,
      name: response.name,
      description: response.description ?? null,
      price: Number(response.price),
      stock: response.stock,
      isActive: response.isActive ?? response.active ?? true,
      category: response.category,
      images: response.images ?? [],
      createdAt: response.createdAt,
      ratingAverage: response.ratingAverage ?? null,
      ratingCount: response.ratingCount ?? 0,
      seller: response.seller
        ? { id: response.seller.id ?? "", name: response.seller.name ?? "" }
        : undefined,
    };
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

  uploadImages(productId: string, files: File[]): Promise<ProductImagesResult> {
    const formData = new FormData();
    for (const file of files) {
      formData.append("files", file, file.name);
    }

    return this.http.post<ProductImagesResult>(
      `/v1/products/${encodeURIComponent(productId)}/images`,
      {
        body: formData,
        // Upload pode enviar até 10 arquivos de 5 MB; o timeout padrão (15 s) é curto.
        timeoutMs: 60_000,
      },
    );
  }

  deleteImage(productId: string, imageUrl: string): Promise<ProductImagesResult> {
    return this.http.delete<ProductImagesResult>(
      `/v1/products/${encodeURIComponent(productId)}/images`,
      { query: { url: imageUrl } },
    );
  }
}
