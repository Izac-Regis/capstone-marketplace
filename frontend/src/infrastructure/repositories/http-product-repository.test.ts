import { beforeEach, describe, expect, it, vi } from "vitest";
import type { HttpClient } from "../http/http-client";
import { HttpProductRepository } from "./http-product-repository";

describe("HttpProductRepository", () => {
  let http: HttpClient;
  let repository: HttpProductRepository;

  beforeEach(() => {
    http = {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    };
    repository = new HttpProductRepository(http);
  });

  it("formata filtros de categoria, preço e nota no padrão JSON:API", async () => {
    vi.mocked(http.get).mockResolvedValueOnce({
      data: [],
      meta: { totalItems: 0, totalPages: 1, currentPage: 1, pageSize: 12 },
    });

    await repository.list({
      name: "Nike",
      category: "Sports",
      minPrice: 90,
      maxPrice: 200,
      minRating: 4,
      sort: "-price",
      page: 1,
      size: 12,
    });

    expect(http.get).toHaveBeenCalledWith("/v1/products", {
      query: {
        "filter[name]": "Nike",
        "filter[category]": "Sports",
        "filter[minPrice]": 90,
        "filter[maxPrice]": 200,
        "filter[minRating]": 4,
        sort: "-price",
        "page[number]": 1,
        "page[size]": 12,
      },
    });
  });

  it("não envia parâmetros vazios ou nulos para evitar 400 da API", async () => {
    vi.mocked(http.get).mockResolvedValueOnce({
      data: [],
      meta: { totalItems: 0, totalPages: 1, currentPage: 1, pageSize: 10 },
    });

    await repository.list({
      name: "",
      category: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      minRating: undefined,
    });

    expect(http.get).toHaveBeenCalledWith("/v1/products", {
      query: {},
    });
  });

  it("mapeia caso de uso 'Sem Resultados' (empty state) da JSON:API", async () => {
    vi.mocked(http.get).mockResolvedValueOnce({
      data: [],
      meta: {
        totalItems: 0,
        totalPages: 1,
        currentPage: 1,
        pageSize: 12,
      },
      links: {
        self: "/v1/products?filter[category]=inexistente",
      },
    });

    const page = await repository.list({ category: "inexistente" });

    expect(page.content).toHaveLength(0);
    expect(page.totalElements).toBe(0);
    expect(page.totalPages).toBe(1);
    expect(page.currentPage).toBe(1);
  });

  it("mapeia múltiplos produtos com imagem, categoria e vendedor", async () => {
    vi.mocked(http.get).mockResolvedValueOnce({
      data: [
        {
          id: "prod-1",
          type: "products",
          attributes: {
            name: "Nike React Flyknit",
            description: "Tênis de corrida",
            price: 180,
            stock: 10,
            category: "Sports",
            images: ["/images/nike.png"],
            createdAt: "2026-03-01T12:00:00Z",
            ratingAverage: 4.4,
            ratingCount: 5,
          },
          relationships: {
            seller: {
              data: { id: "seller-1", type: "users" },
            },
          },
        },
        {
          id: "prod-2",
          type: "products",
          attributes: {
            name: "Stone Plante",
            description: "Planta decorativa",
            price: 16,
            stock: 5,
            category: "Beauty",
            images: [],
            createdAt: "2026-03-02T10:00:00Z",
          },
          relationships: {
            seller: {
              data: { id: "seller-2", type: "users" },
            },
          },
        },
      ],
      meta: {
        totalItems: 2,
        totalPages: 1,
        currentPage: 1,
        pageSize: 12,
      },
    });

    const page = await repository.list();

    expect(page.content).toHaveLength(2);
    expect(page.content[0].name).toBe("Nike React Flyknit");
    expect(page.content[0].price).toBe(180);
    expect(page.content[0].category).toBe("Sports");
    expect(page.content[0].ratingAverage).toBe(4.4);
    expect(page.content[0].ratingCount).toBe(5);
    expect(page.content[1].name).toBe("Stone Plante");
    expect(page.content[1].price).toBe(16);
    expect(page.content[1].images).toEqual([]);
  });

  it("propaga erro da API quando a requisição falha (ex: minPrice > maxPrice)", async () => {
    vi.mocked(http.get).mockRejectedValueOnce(
      new Error("minPrice cannot be greater than maxPrice"),
    );

    await expect(
      repository.list({ minPrice: 300, maxPrice: 100 }),
    ).rejects.toThrow("minPrice cannot be greater than maxPrice");
  });

  it("getById: consulta detalhe e normaliza ProductDetailResponse", async () => {
    vi.mocked(http.get).mockResolvedValueOnce({
      id: "prod-1",
      name: "Nike React Flyknit",
      description: "Tênis de corrida",
      price: 180,
      stock: 10,
      isActive: true,
      seller: { id: "seller-1", name: "Loja Oficial" },
    });

    const product = await repository.getById("prod-1");

    expect(http.get).toHaveBeenCalledWith("/v1/products/prod-1");
    expect(product.id).toBe("prod-1");
    expect(product.name).toBe("Nike React Flyknit");
    expect(product.price).toBe(180);
    expect(product.isActive).toBe(true);
    expect(product.seller).toEqual({ id: "seller-1", name: "Loja Oficial" });
  });

  it("getById: propaga erro quando produto não é encontrado/inválido", async () => {
    vi.mocked(http.get).mockRejectedValueOnce(new Error("not found"));

    await expect(repository.getById("missing")).rejects.toThrow("not found");
    expect(http.get).toHaveBeenCalledWith("/v1/products/missing");
  });

  it("patch: inativa produto enviando isActive=false sem exclusão física", async () => {
    vi.mocked(http.patch).mockResolvedValueOnce({
      id: "prod-1",
      name: "Teclado RGB",
      description: "ABNT2",
      price: 250,
      stock: 10,
      isActive: false,
      sellerId: "seller-1",
    });

    const result = await repository.patch("prod-1", { isActive: false });

    expect(http.patch).toHaveBeenCalledWith("/v1/products/prod-1", {
      body: { isActive: false },
    });
    expect(http.delete).not.toHaveBeenCalled();
    expect(result.isActive).toBe(false);
    expect(result.id).toBe("prod-1");
  });

  it("uploadImages: envia os arquivos no campo files com timeout estendido", async () => {
    const images = [
      "https://storage.test/produtos/prod-1/frente.png",
      "https://storage.test/produtos/prod-1/costas.jpg",
    ];
    vi.mocked(http.post).mockResolvedValueOnce({ productId: "prod-1", images });

    const files = [
      new File(["frente"], "frente.png", { type: "image/png" }),
      new File(["costas"], "costas.jpg", { type: "image/jpeg" }),
    ];

    const result = await repository.uploadImages("prod-1", files);

    expect(http.post).toHaveBeenCalledWith(
      "/v1/products/prod-1/images",
      expect.objectContaining({ timeoutMs: 60_000 }),
    );

    const options = vi.mocked(http.post).mock.calls[0][1] as { body: FormData };
    expect(options.body).toBeInstanceOf(FormData);
    expect(options.body.getAll("files")).toEqual(files);
    expect(result).toEqual({ productId: "prod-1", images });
  });

  it("deleteImage: envia a URL da foto como query param", async () => {
    const imageUrl = "https://storage.test/produtos/prod-1/costas.jpg";
    const images = ["https://storage.test/produtos/prod-1/frente.png"];
    vi.mocked(http.delete).mockResolvedValueOnce({ productId: "prod-1", images });

    const result = await repository.deleteImage("prod-1", imageUrl);

    expect(http.delete).toHaveBeenCalledWith("/v1/products/prod-1/images", {
      query: { url: imageUrl },
    });
    expect(result).toEqual({ productId: "prod-1", images });
  });
});
