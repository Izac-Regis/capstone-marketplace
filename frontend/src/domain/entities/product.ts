export interface ProductSeller {
  id: string;
  name: string;
}

export type ProductSort = "name" | "-name" | "price" | "-price" | "createdAt" | "-createdAt";

export const PRODUCT_SORTS = [
  "name",
  "-name",
  "price",
  "-price",
  "createdAt",
  "-createdAt",
] as const satisfies readonly ProductSort[];

export function isProductSort(value: string | null | undefined): value is ProductSort {
  return (PRODUCT_SORTS as readonly string[]).includes(value ?? "");
}

export const DEFAULT_PRODUCT_SORT: ProductSort = "-createdAt";
export const DEFAULT_PRODUCT_PAGE = 1;
export const DEFAULT_PRODUCT_PAGE_SIZE = 12;
export const MAX_PRODUCT_PAGE_SIZE = 100;

export interface ProductFilters {
  name?: string;
  category?: string;
  sellerId?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface ProductListQuery {
  filters?: ProductFilters;
  sort?: ProductSort;
  page?: number;
  size?: number;
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  category: string | null;
  images: string[];
  createdAt: string;
  sellerId: string;
}

export interface ProductDetail {
  id: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  isActive: boolean;
  seller: ProductSeller;
}

export interface ProductPageLinks {
  self?: string;
  first?: string;
  prev?: string | null;
  next?: string | null;
  last?: string;
}

export interface ProductPage {
  items: Product[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  links: ProductPageLinks;
}

// retorno de POST/PUT/PATCH
export interface ProductSummary {
  id: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  isActive: boolean;
  sellerId: string;
}

export interface CreateProductInput {
  name: string;
  description?: string | null;
  price: number;
  stock: number;
}

export interface UpdateProductInput {
  name: string;
  description?: string | null;
  price: number;
  stock: number;
  isActive: boolean;
}

export type PatchProductInput = Partial<UpdateProductInput>;
