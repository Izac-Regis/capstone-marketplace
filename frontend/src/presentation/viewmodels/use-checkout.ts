"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CheckoutInput } from "@/domain/entities/order";
import { container } from "@/infrastructure/container";
import { cartQueryKey, useCart } from "./use-cart";

export function useCheckout() {
  const queryClient = useQueryClient();
  const {
    user,
    isAuthenticated,
    isSessionLoading,
    items,
    totalPrice,
    isLoading: isCartLoading,
    isError: isCartError,
    error: cartError,
    refetch: refetchCart,
  } = useCart();

  const checkoutMutation = useMutation({
    mutationFn: (input: CheckoutInput) => container.orders.checkout(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: cartQueryKey });
      await queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });

  return {
    user,
    isAuthenticated,
    isSessionLoading,
    items,
    totalPrice,
    isCartLoading,
    isCartError,
    cartError,
    refetchCart,
    confirmCheckout: checkoutMutation.mutateAsync,
    isConfirming: checkoutMutation.isPending,
    checkoutResult: checkoutMutation.data ?? null,
    checkoutError: checkoutMutation.error,
    resetCheckout: checkoutMutation.reset,
  };
}
