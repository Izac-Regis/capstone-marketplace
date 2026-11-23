"use client";

import { useQuery } from "@tanstack/react-query";
import { container } from "@/infrastructure/container";
import type { Category } from "@/domain/entities/category";

export function useCategories() {
  const query = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: () => container.categories.list(),
    staleTime: 5 * 60 * 1000,
  });

  return {
    categories: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
