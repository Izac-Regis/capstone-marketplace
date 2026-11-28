"use client";

import { useQuery } from "@tanstack/react-query";
import { container } from "@/infrastructure/container";
import type { Page } from "@/domain/entities/common";
import type { Product } from "@/domain/entities/product";

export interface UseProductCatalogParams {
  search?: string;
  category?: string | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  minRating?: number | null;
  sort?: string;
  page?: number;
  pageSize?: number;
}

export function useProductCatalog({
  search,
  category,
  minPrice,
  maxPrice,
  minRating,
  sort,
  page = 1,
  pageSize = 12,
}: UseProductCatalogParams) {
  const query = useQuery<Page<Product>>({
    queryKey: [
      "products",
      {
        search: search?.trim() || undefined,
        category: category?.trim() || undefined,
        minPrice: minPrice ?? undefined,
        maxPrice: maxPrice ?? undefined,
        minRating: minRating ?? undefined,
        sort: sort || undefined,
        page,
        size: pageSize,
      },
    ],
    queryFn: () =>
      container.products.list({
        name: search?.trim() || undefined,
        category: category?.trim() || undefined,
        minPrice: minPrice ?? undefined,
        maxPrice: maxPrice ?? undefined,
        minRating: minRating ?? undefined,
        sort: sort || undefined,
        page,
        size: pageSize,
      }),
  });

  return {
    products: query.data?.content ?? [],
    currentPage: query.data?.currentPage ?? page,
    totalPages: query.data?.totalPages ?? 1,
    totalElements: query.data?.totalElements ?? 0,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

