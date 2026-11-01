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
  seller: ProductSeller;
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
  search?: string;
  sellerId?: string;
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
