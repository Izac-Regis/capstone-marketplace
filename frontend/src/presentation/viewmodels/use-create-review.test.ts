import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CreateReviewInput, Review } from "@/domain/entities/review";

const state = vi.hoisted(() => ({
  create: vi.fn<() => Promise<Review>>(),
  mutationFn: null as null | ((input: CreateReviewInput) => Promise<Review>),
}));

vi.mock("@/infrastructure/container", () => ({
  container: {
    reviews: {
      create: state.create,
    },
  },
}));

vi.mock("@tanstack/react-query", () => ({
  useMutation: (options: { mutationFn: (input: CreateReviewInput) => Promise<Review> }) => {
    state.mutationFn = options.mutationFn;
    return {
      mutateAsync: vi.fn(),
      isPending: false,
      variables: undefined,
      error: null,
      isSuccess: false,
      reset: vi.fn(),
    };
  },
}));

import { useCreateReview } from "./use-create-review";

describe("useCreateReview", () => {
  const created: Review = {
    id: "rev-1",
    productId: "prod-1",
    author: { id: "u-1", name: "Ana" },
    rate: 5,
    comment: "Ótimo",
    relevant: 0,
    votedByUser: false,
    createdAt: "2026-01-01T00:00:00Z",
  };

  beforeEach(() => {
    vi.clearAllMocks();
    state.mutationFn = null;
    useCreateReview("prod-1");
  });

  it("publica avaliação no produto informado", async () => {
    state.create.mockResolvedValueOnce(created);
    if (!state.mutationFn) {
      throw new Error("mutationFn não registrado");
    }

    await expect(state.mutationFn({ nota: 5, comment: "Ótimo" })).resolves.toEqual(created);
    expect(state.create).toHaveBeenCalledWith("prod-1", { nota: 5, comment: "Ótimo" });
  });
});
