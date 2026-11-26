import { beforeEach, describe, expect, it, vi } from "vitest";
import type { HttpClient } from "../http/http-client";
import { HttpReviewRepository } from "./http-review-repository";

describe("HttpReviewRepository", () => {
  let http: HttpClient;
  let repository: HttpReviewRepository;

  beforeEach(() => {
    http = {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    };
    repository = new HttpReviewRepository(http);
  });

  it("listByProduct: consulta avaliações com paginação e ordenação padrão", async () => {
    const page = { content: [], currentPage: 0, pageSize: 20, totalPages: 0, totalElements: 0 };
    vi.mocked(http.get).mockResolvedValueOnce(page);

    await expect(repository.listByProduct("prod/1")).resolves.toEqual(page);

    expect(http.get).toHaveBeenCalledWith("/v1/products/prod%2F1/reviews", {
      query: { page: 0, size: 20, sort: "createdAt,desc" },
    });
  });

  it("listByProduct: encaminha página, tamanho e ordenação informados", async () => {
    vi.mocked(http.get).mockResolvedValueOnce({
      content: [],
      currentPage: 1,
      pageSize: 10,
      totalPages: 2,
      totalElements: 20,
    });

    await repository.listByProduct("prod-1", 1, 10, "relevance,desc");

    expect(http.get).toHaveBeenCalledWith("/v1/products/prod-1/reviews", {
      query: { page: 1, size: 10, sort: "relevance,desc" },
    });
  });

  it("create: publica avaliação com nota e comentário", async () => {
    vi.mocked(http.post).mockResolvedValueOnce({ id: "rev-1" });

    await repository.create("prod-1", { nota: 5, comment: "Ótimo" });

    expect(http.post).toHaveBeenCalledWith("/v1/products/prod-1/reviews", {
      body: { nota: 5, comment: "Ótimo" },
    });
  });

  it("addRelevance e removeRelevance: usam PUT e DELETE na rota do voto", async () => {
    vi.mocked(http.put).mockResolvedValueOnce(undefined);
    vi.mocked(http.delete).mockResolvedValueOnce(undefined);

    await repository.addRelevance("rev/1");
    await repository.removeRelevance("rev/1");

    expect(http.put).toHaveBeenCalledWith("/v1/reviews/rev%2F1/relevance");
    expect(http.delete).toHaveBeenCalledWith("/v1/reviews/rev%2F1/relevance");
  });
});
