"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { container } from "@/infrastructure/container";
import { useSession } from "./use-session";

export const sellerProductsQueryKey = (sellerId: string) =>
  ["seller-products", sellerId] as const;

export function useSellerProducts() {
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isLoading: isSessionLoading } = useSession();

  const sellerId = user?.id ?? "";
  const isSeller = isAuthenticated && user?.role === "SELLER";

  const productsQuery = useQuery({
    queryKey: sellerProductsQueryKey(sellerId),
    queryFn: () => container.products.list({ sellerId, page: 1, size: 50 }),
    enabled: isSeller && Boolean(sellerId),
  });

  const inactivateMutation = useMutation({
    mutationFn: (productId: string) =>
      container.products.patch(productId, { isActive: false }),
    onSuccess: async () => {
      if (sellerId) {
        await queryClient.invalidateQueries({
          queryKey: sellerProductsQueryKey(sellerId),
        });
      }
    },
  });

  return {
    user,
    isSessionLoading,
    isSeller,
    products: productsQuery.data?.content ?? [],
    isLoading: productsQuery.isLoading,
    isFetching: productsQuery.isFetching,
    isError: productsQuery.isError,
    error: productsQuery.error,
    refetch: productsQuery.refetch,
    inactivate: inactivateMutation.mutateAsync,
    inactivatingId: inactivateMutation.isPending
      ? (inactivateMutation.variables ?? null)
      : null,
    inactivateError: inactivateMutation.error,
    resetInactivateError: inactivateMutation.reset,
  };
}
