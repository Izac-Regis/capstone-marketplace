import { beforeEach, describe, expect, it, vi } from "vitest";
import type { HttpClient } from "../http/http-client";
import { HttpFavoriteRepository } from "./http-favorite-repository";

describe("HttpFavoriteRepository", () => {
  let http: HttpClient;
  let repository: HttpFavoriteRepository;

  beforeEach(() => {
    http = {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    };
    repository = new HttpFavoriteRepository(http);
  });

  it("list: consulta favoritos do usuário autenticado com paginação", async () => {
    vi.mocked(http.get).mockResolvedValueOnce({
      content: [
        { productId: "prod-1", name: "Teclado", price: 99.9, isActive: true },
      ],
      currentPage: 0,
      pageSize: 20,
      totalPages: 1,
      totalElements: 1,
    });

    const page = await repository.list(0, 20);

    expect(http.get).toHaveBeenCalledWith("/v1/users/me/favorites", {
      query: { page: 0, size: 20 },
    });
    expect(page.content).toHaveLength(1);
    expect(page.content[0]).toEqual({
      productId: "prod-1",
      name: "Teclado",
      price: 99.9,
      isActive: true,
    });
  });

  it("add: inclui produto nos favoritos do usuário", async () => {
    vi.mocked(http.put).mockResolvedValueOnce(undefined);

    await repository.add("prod-1");

    expect(http.put).toHaveBeenCalledWith("/v1/users/me/favorites/prod-1");
  });

  it("remove: remove produto dos favoritos do usuário", async () => {
    vi.mocked(http.delete).mockResolvedValueOnce(undefined);

    await repository.remove("prod-1");

    expect(http.delete).toHaveBeenCalledWith("/v1/users/me/favorites/prod-1");
  });
});
