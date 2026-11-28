"use client";

import { useQuery } from "@tanstack/react-query";
import { container } from "@/infrastructure/container";
import { getErrorMessage } from "@/presentation/lib/error-message";

export const sellerApplicationStatusQueryKey = ["seller-application", "me"] as const;

export function useSellerApplicationStatus(enabled: boolean) {
  const query = useQuery({
    queryKey: sellerApplicationStatusQueryKey,
    queryFn: () => container.sellerApplication.getMine(),
    enabled,
    staleTime: 30_000,
  });

  return {
    application: query.data ?? null,
    isLoading: query.isLoading,
    error: query.error ? getErrorMessage(query.error) : null,
    refetch: query.refetch,
  };
}
