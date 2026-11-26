import { beforeEach, describe, expect, it, vi } from "vitest";

type ToggleInput = { reviewId: string; currentlyRelevant: boolean };
type ToggleOutput = { reviewId: string; nextRelevant: boolean };

const state = vi.hoisted(() => ({
  addRelevance: vi.fn<() => Promise<void>>(),
  removeRelevance: vi.fn<() => Promise<void>>(),
  mutationFn: null as null | ((input: ToggleInput) => Promise<ToggleOutput>),
}));

vi.mock("@/infrastructure/container", () => ({
  container: {
    reviews: {
      addRelevance: state.addRelevance,
      removeRelevance: state.removeRelevance,
    },
  },
}));

vi.mock("@tanstack/react-query", () => ({
  useMutation: (options: { mutationFn: (input: ToggleInput) => Promise<ToggleOutput> }) => {
    state.mutationFn = options.mutationFn;
    return {
      mutateAsync: vi.fn(),
      isPending: false,
      variables: undefined,
      error: null,
      reset: vi.fn(),
    };
  },
}));

import { useReviewRelevance } from "./use-review-relevance";

describe("useReviewRelevance", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.mutationFn = null;
    useReviewRelevance();
  });

  function mutationFn() {
    if (!state.mutationFn) {
      throw new Error("mutationFn não registrado");
    }
    return state.mutationFn;
  }

  it("marca relevante quando o usuário ainda não votou", async () => {
    state.addRelevance.mockResolvedValueOnce(undefined);

    await expect(mutationFn()({ reviewId: "rev-1", currentlyRelevant: false })).resolves.toEqual({
      reviewId: "rev-1",
      nextRelevant: true,
    });
    expect(state.addRelevance).toHaveBeenCalledWith("rev-1");
    expect(state.removeRelevance).not.toHaveBeenCalled();
  });

  it("remove relevância quando o usuário já votou", async () => {
    state.removeRelevance.mockResolvedValueOnce(undefined);

    await expect(mutationFn()({ reviewId: "rev-1", currentlyRelevant: true })).resolves.toEqual({
      reviewId: "rev-1",
      nextRelevant: false,
    });
    expect(state.removeRelevance).toHaveBeenCalledWith("rev-1");
    expect(state.addRelevance).not.toHaveBeenCalled();
  });
});
