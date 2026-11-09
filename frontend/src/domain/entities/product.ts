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

export interface ProductListQuery extends PageQuery {
  name?: string;
  search?: string;
  category?: string;
  sellerId?: string;
  minPrice?: number;
  maxPrice?: number;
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
