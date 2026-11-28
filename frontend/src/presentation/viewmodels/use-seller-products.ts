"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { container } from "@/infrastructure/container";
import type { Page } from "@/domain/entities/common";
import type { Product } from "@/domain/entities/product";
import { getErrorMessage } from "@/presentation/lib/error-message";
import type { EditProductFormValues } from "@/presentation/validation/product";
import { useSession } from "./use-session";

export interface UseSellerProductsOptions {
  /** Busca por nome, aplicada no backend (filter[name]). */
  search?: string;
}

interface UpdateProductArgs {
  productId: string;
  values: EditProductFormValues;
}

interface ChangeStatusArgs {
  productId: string;
  isActive: boolean;
}

interface UploadImagesArgs {
  productId: string;
  files: File[];
}

interface DeleteImageArgs {
  productId: string;
  imageUrl: string;
}

type ChangeImagesArgs = UploadImagesArgs | DeleteImageArgs;

export const sellerProductsQueryKey = (sellerId: string, search?: string) =>
  ["seller-products", sellerId, search?.trim() || undefined] as const;

export function useSellerProducts(options: UseSellerProductsOptions = {}) {
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isLoading: isSessionLoading } = useSession();
  const sellerId = user?.id ?? "";
  const isSeller = isAuthenticated && user?.role === "SELLER";
  const search = options.search?.trim() || undefined;

  const productsQuery = useQuery<Page<Product>>({
    queryKey: sellerProductsQueryKey(sellerId, search),
    queryFn: () =>
      container.products.list({
        sellerId,
        name: search,
        page: 1,
        size: 50,
      }),
    enabled: isSeller && Boolean(sellerId),
  });

  const invalidateProductLists = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["seller-products"] }),
      queryClient.invalidateQueries({ queryKey: ["products"] }),
    ]);
  };

  const updateMutation = useMutation({
    mutationFn: ({ productId, values }: UpdateProductArgs) =>
      container.products.update(productId, {
        name: values.name.trim(),
        description: values.description?.trim() || null,
        price: Number(values.price),
        stock: Number(values.stock),
        isActive: values.isActive,
      }),
    onSuccess: invalidateProductLists,
  });

  const statusMutation = useMutation({
    mutationFn: ({ productId, isActive }: ChangeStatusArgs) =>
      container.products.patch(productId, { isActive }),
    onSuccess: invalidateProductLists,
  });

  const imagesMutation = useMutation({
    mutationFn: (args: ChangeImagesArgs) =>
      "files" in args
        ? container.products.uploadImages(args.productId, args.files)
        : container.products.deleteImage(args.productId, args.imageUrl),
    onSuccess: invalidateProductLists,
  });

  return {
    user,
    isSessionLoading,
    isSeller,
    products: productsQuery.data?.content ?? [],
    totalProducts: productsQuery.data?.totalElements ?? 0,
    isLoading: productsQuery.isLoading,
    isFetching: productsQuery.isFetching,
    isError: productsQuery.isError,
    error: productsQuery.error ? getErrorMessage(productsQuery.error) : null,
    refetch: productsQuery.refetch,

    updateProduct: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    updateError: updateMutation.error ? getErrorMessage(updateMutation.error) : null,
    resetUpdateState: updateMutation.reset,

    inactivate: (productId: string) =>
      statusMutation.mutateAsync({ productId, isActive: false }),
    activate: (productId: string) =>
      statusMutation.mutateAsync({ productId, isActive: true }),
    isChangingStatus: statusMutation.isPending,
    changingStatusId: statusMutation.isPending
      ? (statusMutation.variables?.productId ?? null)
      : null,
    statusError: statusMutation.error ? getErrorMessage(statusMutation.error) : null,
    resetStatusError: statusMutation.reset,

    uploadImages: (productId: string, files: File[]) =>
      imagesMutation.mutateAsync({ productId, files }),
    deleteImage: (productId: string, imageUrl: string) =>
      imagesMutation.mutateAsync({ productId, imageUrl }),
    isChangingImages: imagesMutation.isPending,
    imageError: imagesMutation.error ? getErrorMessage(imagesMutation.error) : null,
    resetImageState: imagesMutation.reset,
  };
}
