"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { SellerApplicationInput } from "@/domain/entities/seller-application";
import { container } from "@/infrastructure/container";
import { sessionQueryKey } from "./use-session";
import { sellerApplicationStatusQueryKey } from "./use-seller-application-status";

export function useBecomeSeller() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (input: SellerApplicationInput) =>
      container.sellerApplication.apply(input),
    onSuccess: async () => {
      // A solicitação fica PENDING e não altera o papel; sincroniza sessão
      // e status da solicitação após o envio.
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: sessionQueryKey }),
        queryClient.invalidateQueries({ queryKey: sellerApplicationStatusQueryKey }),
      ]);
    },
  });

  return {
    apply: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.error,
    result: mutation.data,
    reset: mutation.reset,
  };
}
