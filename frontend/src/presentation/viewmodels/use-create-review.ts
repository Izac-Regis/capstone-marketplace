"use client";

import { useMutation } from "@tanstack/react-query";
import type { CreateReviewInput } from "@/domain/entities/review";
import { container } from "@/infrastructure/container";

export function useCreateReview(productId: string) {
  const mutation = useMutation({
    mutationFn: (input: CreateReviewInput) => container.reviews.create(productId, input),
  });

  return {
    createReview: mutation.mutateAsync,
    isSubmitting: mutation.isPending,
    error: mutation.error,
    isSuccess: mutation.isSuccess,
    reset: mutation.reset,
  };
}
