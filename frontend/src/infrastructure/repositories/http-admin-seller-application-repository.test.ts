import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SellerApplicationResult } from "@/domain/entities/seller-application";
import type { HttpClient } from "../http/http-client";
import { HttpAdminSellerApplicationRepository } from "./http-admin-seller-application-repository";

describe("HttpAdminSellerApplicationRepository", () => {
  const application: SellerApplicationResult = {
    id: "app-1",
    userId: "user-1",
    applicantName: "Izac",
    storeName: "Loja do Izac",
    status: "PENDING",
    createdAt: "2026-01-01T00:00:00Z",
  };
  const emptyPage = {
    content: [],
    currentPage: 0,
    pageSize: 20,
    totalPages: 0,
    totalElements: 0,
  };
  let http: HttpClient;
  let repository: HttpAdminSellerApplicationRepository;

  beforeEach(() => {
    http = {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    };
    repository = new HttpAdminSellerApplicationRepository(http);
  });

  it("list: envia status, página e tamanho na query", async () => {
    vi.mocked(http.get).mockResolvedValueOnce(emptyPage);

    await expect(
      repository.list({ status: "PENDING", page: 0, size: 20 }),
    ).resolves.toEqual(emptyPage);

    expect(http.get).toHaveBeenCalledWith("/v1/admin/seller-applications", {
      query: { status: "PENDING", page: 0, size: 20 },
    });
  });

  it("list: omite o status quando não há filtro", async () => {
    vi.mocked(http.get).mockResolvedValueOnce(emptyPage);

    await repository.list({ page: 2, size: 10 });

    expect(http.get).toHaveBeenCalledWith("/v1/admin/seller-applications", {
      query: { status: undefined, page: 2, size: 10 },
    });
  });

  it("approve: usa PATCH na rota de aprovação com id codificado", async () => {
    vi.mocked(http.patch).mockResolvedValueOnce(application);

    await expect(repository.approve("app/1")).resolves.toEqual(application);

    expect(http.patch).toHaveBeenCalledWith(
      "/v1/admin/seller-applications/app%2F1/approve",
    );
  });

  it("reject: envia o motivo aparado no body quando preenchido", async () => {
    vi.mocked(http.patch).mockResolvedValueOnce({ ...application, status: "REJECTED" });

    await repository.reject("app-1", "  Dados insuficientes  ");

    expect(http.patch).toHaveBeenCalledWith(
      "/v1/admin/seller-applications/app-1/reject",
      { body: { reason: "Dados insuficientes" } },
    );
  });

  it("reject: omite o body quando o motivo está vazio", async () => {
    vi.mocked(http.patch).mockResolvedValueOnce({ ...application, status: "REJECTED" });

    await repository.reject("app-1", "   ");

    expect(http.patch).toHaveBeenCalledWith(
      "/v1/admin/seller-applications/app-1/reject",
      undefined,
    );
  });
});
