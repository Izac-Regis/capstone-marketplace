"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { AddCartItemInput } from "@/domain/entities/cart";
import { container } from "@/infrastructure/container";
import { cartQueryKey } from "./use-cart";

export function useAddToCart() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (input: AddCartItemInput) => container.cart.addItem(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: cartQueryKey });
    },
  });

  return {
    addToCart: mutation.mutateAsync,
    isAdding: mutation.isPending,
    error: mutation.error,
    isSuccess: mutation.isSuccess,
    reset: mutation.reset,
  };
}
