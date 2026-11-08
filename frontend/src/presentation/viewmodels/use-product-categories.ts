"use client";

import { useQuery } from "@tanstack/react-query";
import { MAX_PRODUCT_PAGE_SIZE } from "@/domain/entities/product";
import { container } from "@/infrastructure/container";

export const productCategoriesQueryKey = ["products", "categories"] as const;

export function useProductCategories() {
  const query = useQuery({
    queryKey: productCategoriesQueryKey,
    queryFn: () =>
      container.products.list({
        page: 1,
        size: MAX_PRODUCT_PAGE_SIZE,
        sort: "name",
      }),
    staleTime: 5 * 60_000,
    select: (page) =>
      Array.from(
        new Set(
          page.items
            .map((product) => product.category?.trim() ?? "")
            .filter((category) => category.length > 0),
        ),
      ).sort((a, b) => a.localeCompare(b, "pt-BR")),
  });

  return {
    categories: query.data ?? [],
    isLoading: query.isPending,
  };
}
