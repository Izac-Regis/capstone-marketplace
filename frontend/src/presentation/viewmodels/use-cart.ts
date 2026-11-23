"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getCartItemCount, type UpdateCartItemQuantityInput } from "@/domain/entities/cart";
import { container } from "@/infrastructure/container";
import { useSession } from "./use-session";

export const cartQueryKey = ["cart"] as const;

function useCartQuery(enabled: boolean) {
  return useQuery({
    queryKey: cartQueryKey,
    queryFn: () => container.cart.get(),
    enabled,
  });
}

export interface UpdateCartQuantityInput extends UpdateCartItemQuantityInput {
  productId: string;
}

export function useCart() {
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isLoading: isSessionLoading } = useSession();

  const cartQuery = useCartQuery(Boolean(user && isAuthenticated));

  const invalidateCart = async () => {
    await queryClient.invalidateQueries({ queryKey: cartQueryKey });
  };

  const updateMutation = useMutation({
    mutationFn: ({ productId, quantity }: UpdateCartQuantityInput) =>
      container.cart.updateItemQuantity(productId, { quantity }),
    onSuccess: invalidateCart,
  });

  const removeMutation = useMutation({
    mutationFn: (productId: string) => container.cart.removeItem(productId),
    onSuccess: invalidateCart,
  });

  const checkoutMutation = useMutation({
    mutationFn: () => container.orders.checkout({ paymentMethod: "CREDIT_CARD_MOCK" }),
    onSuccess: async () => {
      await invalidateCart();
      await queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });

  return {
    user,
    isAuthenticated,
    isSessionLoading,
    cart: cartQuery.data ?? null,
    items: cartQuery.data?.items ?? [],
    totalPrice: cartQuery.data?.totalPrice ?? 0,
    isLoading: cartQuery.isLoading,
    isError: cartQuery.isError,
    error: cartQuery.error,
    refetch: cartQuery.refetch,
    updateQuantity: updateMutation.mutateAsync,
    updatingId: (updateMutation.variables as UpdateCartQuantityInput | undefined)?.productId ?? null,
    isUpdating: updateMutation.isPending,
    updateError: updateMutation.error,
    removeItem: removeMutation.mutateAsync,
    removingId: (removeMutation.variables as string | undefined) ?? null,
    isRemoving: removeMutation.isPending,
    removeError: removeMutation.error,
    checkout: checkoutMutation.mutateAsync,
    isCheckingOut: checkoutMutation.isPending,
    checkoutResult: checkoutMutation.data,
    checkoutError: checkoutMutation.error,
  };
}

export function useCartCount() {
  const { user, isAuthenticated } = useSession();
  return getCartItemCount(useCartQuery(Boolean(user && isAuthenticated)).data?.items ?? []);
}
