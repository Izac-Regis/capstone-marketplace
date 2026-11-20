"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { container } from "@/infrastructure/container";

export function useProductFavorite(productId: string, enabled = true) {
  const queryClient = useQueryClient();

  const favoritesQuery = useQuery({
    queryKey: ["favorites"],
    queryFn: () => container.favorites.list(0, 100),
    retry: false,
    enabled,
  });

  const isFavorited = Boolean(
    favoritesQuery.data?.content.some((item) => item.productId === productId),
  );

  const addMutation = useMutation({
    mutationFn: () => container.favorites.add(productId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });

  const removeMutation = useMutation({
    mutationFn: () => container.favorites.remove(productId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });

  const toggle = async () => {
    if (isFavorited) {
      await removeMutation.mutateAsync();
    } else {
      await addMutation.mutateAsync();
    }
  };

  return {
    isFavorited,
    toggle,
    isToggling: addMutation.isPending || removeMutation.isPending,
    error: addMutation.error ?? removeMutation.error,
  };
}
