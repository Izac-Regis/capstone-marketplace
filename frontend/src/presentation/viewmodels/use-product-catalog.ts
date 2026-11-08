"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import type { ProductFilters, ProductListQuery, ProductSort } from "@/domain/entities/product";
import { container } from "@/infrastructure/container";
import { parseProductQuery, toProductSearchParams } from "@/presentation/lib/product-query";

export const productListQueryKey = ["products", "list"] as const;

export function useProductCatalog() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const query = useMemo(
    () => parseProductQuery(new URLSearchParams(searchParams.toString())),
    [searchParams],
  );

  const productsQuery = useQuery({
    queryKey: [...productListQueryKey, query],
    queryFn: () => container.products.list(query),
    placeholderData: keepPreviousData,
  });

  const replaceQuery = useCallback(
    (next: ProductListQuery) => {
      const queryString = toProductSearchParams(next).toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
    },
    [pathname, router],
  );

  const setFilters = useCallback(
    (filters: ProductFilters) => {
      replaceQuery({ ...query, filters, page: 1 });
    },
    [query, replaceQuery],
  );

  const setSort = useCallback(
    (sort: ProductSort) => {
      replaceQuery({ ...query, sort, page: 1 });
    },
    [query, replaceQuery],
  );

  const setPage = useCallback(
    (page: number) => {
      replaceQuery({ ...query, page: Math.max(1, page) });
    },
    [query, replaceQuery],
  );

  const retry = useCallback(() => {
    void productsQuery.refetch();
  }, [productsQuery]);

  const data = productsQuery.data;

  return {
    query,
    items: data?.items ?? [],
    meta: {
      totalItems: data?.totalItems ?? 0,
      totalPages: data?.totalPages ?? 0,
      currentPage: data?.currentPage ?? query.page ?? 1,
      pageSize: data?.pageSize ?? query.size ?? 0,
    },
    isLoading: productsQuery.isPending,
    isFetching: productsQuery.isFetching,
    error: productsQuery.error,
    retry,
    setFilters,
    setSort,
    setPage,
  };
}
