import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReviewUseCases } from "./review-use-cases";
import type { ReviewRepository } from "@/domain/repositories/review-repository";

describe("ReviewUseCases", () => {
  let repository: ReviewRepository;
  let useCases: ReviewUseCases;

  beforeEach(() => {
    repository = {
      listByProduct: vi.fn(),
      create: vi.fn(),
      addRelevance: vi.fn(),
      removeRelevance: vi.fn(),
    };
    useCases = new ReviewUseCases(repository);
  });

  it("repassa listagem com paginação e ordenação", async () => {
    const page = { content: [], currentPage: 0, pageSize: 20, totalPages: 0, totalElements: 0 };
    vi.mocked(repository.listByProduct).mockResolvedValueOnce(page);

    await expect(useCases.listByProduct("prod-1", 1, 10, "rate,asc")).resolves.toEqual(page);
    expect(repository.listByProduct).toHaveBeenCalledWith("prod-1", 1, 10, "rate,asc");
  });

  it("repassa criação e votos de relevância", async () => {
    const review = {
      id: "rev-1",
      productId: "prod-1",
      author: { id: "u-1", name: "Ana" },
      rate: 5,
      comment: null,
      relevant: 0,
      votedByUser: false,
      createdAt: "2026-01-01T00:00:00Z",
    };
    vi.mocked(repository.create).mockResolvedValueOnce(review);
    vi.mocked(repository.addRelevance).mockResolvedValueOnce(undefined);
    vi.mocked(repository.removeRelevance).mockResolvedValueOnce(undefined);

    await expect(useCases.create("prod-1", { nota: 5 })).resolves.toEqual(review);
    await useCases.addRelevance("rev-1");
    await useCases.removeRelevance("rev-1");

    expect(repository.create).toHaveBeenCalledWith("prod-1", { nota: 5 });
    expect(repository.addRelevance).toHaveBeenCalledWith("rev-1");
    expect(repository.removeRelevance).toHaveBeenCalledWith("rev-1");
  });
});
