"use client";

import { useMutation } from "@tanstack/react-query";
import { container } from "@/infrastructure/container";

interface ToggleRelevanceInput {
  reviewId: string;
  currentlyRelevant: boolean;
}

export function useReviewRelevance() {
  const mutation = useMutation({
    mutationFn: async ({ reviewId, currentlyRelevant }: ToggleRelevanceInput) => {
      if (currentlyRelevant) {
        await container.reviews.removeRelevance(reviewId);
      } else {
        await container.reviews.addRelevance(reviewId);
      }
      return { reviewId, nextRelevant: !currentlyRelevant };
    },
  });

  return {
    toggleRelevance: mutation.mutateAsync,
    pendingReviewId: mutation.isPending ? (mutation.variables?.reviewId ?? null) : null,
    error: mutation.error,
    reset: mutation.reset,
  };
}
