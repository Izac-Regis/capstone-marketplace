import type { PageQuery } from "./common";

export interface ProductSeller {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  isActive: boolean;
  category?: string;
  images?: string[];
  createdAt?: string;
  seller?: ProductSeller;
  ratingAverage?: number | null;
  ratingCount?: number | null;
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

// retorno de POST /v1/products/{productId}/images
export interface ProductImagesResult {
  productId: string;
  images: string[];
}

export interface ProductListQuery extends PageQuery {
  name?: string;
  search?: string;
  category?: string;
  sellerId?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
}

export interface CreateProductInput {
  name: string;
  description?: string | null;
  price: number;
  stock: number;
  category?: string;
  images?: string[];
}

export interface UpdateProductInput {
  name: string;
  description?: string | null;
  price: number;
  stock: number;
  isActive: boolean;
  category?: string;
  images?: string[];
}

export type PatchProductInput = Partial<UpdateProductInput>;
