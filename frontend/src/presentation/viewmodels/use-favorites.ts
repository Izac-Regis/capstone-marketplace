"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Page } from "@/domain/entities/common";
import type { FavoriteItem } from "@/domain/entities/favorite";
import { container } from "@/infrastructure/container";
import { useSession } from "./use-session";

export const favoritesQueryKey = (page: number, size: number) =>
  ["favorites", "page", page, size] as const;

export function useFavorites(page = 0, size = 20) {
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isLoading: isSessionLoading } = useSession();

  const favoritesQuery = useQuery({
    queryKey: favoritesQueryKey(page, size),
    queryFn: () => container.favorites.list(page, size),
    enabled: Boolean(user && isAuthenticated),
  });

  const removeMutation = useMutation({
    mutationFn: (productId: string) => container.favorites.remove(productId),
    onMutate: async (productId) => {
      await queryClient.cancelQueries({ queryKey: favoritesQueryKey(page, size) });
      const previous = queryClient.getQueryData<Page<FavoriteItem>>(favoritesQueryKey(page, size));
      queryClient.setQueryData<Page<FavoriteItem>>(favoritesQueryKey(page, size), (old) => {
        if (!old) return old;
        const content = old.content.filter((item) => item.productId !== productId);
        const removed = old.content.length !== content.length;
        return {
          ...old,
          content,
          totalElements: removed ? Math.max(0, old.totalElements - 1) : old.totalElements,
        };
      });
      queryClient.setQueriesData<Page<FavoriteItem>>({ queryKey: ["favorites"] }, (old) => {
        if (!old || !Array.isArray(old.content)) return old;
        return {
          ...old,
          content: old.content.filter((item) => item.productId !== productId),
        };
      });
      return { previous };
    },
    onError: (_err, _productId, context) => {
      if (context?.previous) {
        queryClient.setQueryData(favoritesQueryKey(page, size), context.previous);
      }
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });

  return {
    user,
    isAuthenticated,
    isSessionLoading,
    favoritesPage: favoritesQuery.data ?? null,
    items: favoritesQuery.data?.content ?? [],
    isLoading: favoritesQuery.isLoading,
    isError: favoritesQuery.isError,
    error: favoritesQuery.error,
    refetch: favoritesQuery.refetch,
    removeFavorite: removeMutation.mutateAsync,
    removingId: (removeMutation.variables as string | undefined) ?? null,
    isRemoving: removeMutation.isPending,
    removeError: removeMutation.error,
  };
}
