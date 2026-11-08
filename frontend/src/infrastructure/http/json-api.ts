import {
  DEFAULT_PRODUCT_PAGE,
  DEFAULT_PRODUCT_PAGE_SIZE,
  DEFAULT_PRODUCT_SORT,
  type Product,
  type ProductListQuery,
  type ProductPage,
  type ProductPageLinks,
} from "@/domain/entities/product";
import type { QueryValue } from "./http-client";

export interface JsonApiResource<A, R = unknown> {
  type: string;
  id: string;
  attributes: A;
  relationships?: R;
  links?: { self?: string };
}

export interface JsonApiMeta {
  totalItems: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

export interface JsonApiListResponse<A, R = unknown> {
  data: JsonApiResource<A, R>[];
  meta: JsonApiMeta;
  links: ProductPageLinks;
}

export interface ProductAttributes {
  name: string;
  description: string | null;
  price: number;
  stock: number;
  category: string | null;
  images: string[];
  createdAt: string;
}

export interface ProductRelationships {
  seller?: { data?: { type: string; id: string } | null };
}

export function buildProductQuery(query: ProductListQuery = {}): Record<string, QueryValue> {
  const filters = query.filters ?? {};
  const params: Record<string, QueryValue> = {
    "page[number]": query.page ?? DEFAULT_PRODUCT_PAGE,
    "page[size]": query.size ?? DEFAULT_PRODUCT_PAGE_SIZE,
    sort: query.sort ?? DEFAULT_PRODUCT_SORT,
  };

  if (filters.name?.trim()) {
    params["filter[name]"] = filters.name.trim();
  }
  if (filters.category?.trim()) {
    params["filter[category]"] = filters.category.trim();
  }
  if (filters.sellerId?.trim()) {
    params["filter[sellerId]"] = filters.sellerId.trim();
  }
  if (filters.minPrice !== undefined) {
    params["filter[minPrice]"] = filters.minPrice;
  }
  if (filters.maxPrice !== undefined) {
    params["filter[maxPrice]"] = filters.maxPrice;
  }

  return params;
}

export function toProductPage(
  response: JsonApiListResponse<ProductAttributes, ProductRelationships>,
): ProductPage {
  return {
    items: response.data.map(toProduct),
    totalItems: response.meta.totalItems,
    totalPages: response.meta.totalPages,
    currentPage: response.meta.currentPage,
    pageSize: response.meta.pageSize,
    links: response.links,
  };
}

export function toProduct(
  resource: JsonApiResource<ProductAttributes, ProductRelationships>,
): Product {
  return {
    id: resource.id,
    name: resource.attributes.name,
    description: resource.attributes.description,
    price: resource.attributes.price,
    stock: resource.attributes.stock,
    category: resource.attributes.category,
    images: resource.attributes.images ?? [],
    createdAt: resource.attributes.createdAt,
    sellerId: resource.relationships?.seller?.data?.id ?? "",
  };
}

