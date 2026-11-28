import { beforeEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { AppError } from "@/domain/errors/app-error";
import type { SellerApplicationResult } from "@/domain/entities/seller-application";
import {
  AdminSellerApplicationsView,
  RejectApplicationForm,
} from "./admin-seller-applications-view";

const mockUseAdminSellerApplications = vi.fn();

vi.mock("@/presentation/viewmodels/use-admin-seller-applications", () => ({
  useAdminSellerApplications: () => mockUseAdminSellerApplications(),
}));

const admin = {
  id: "admin-1",
  name: "Admin",
  email: "admin@test.com",
  role: "ADMIN",
  createdAt: "2026-01-01T00:00:00Z",
};

const pending: SellerApplicationResult = {
  id: "app-1",
  userId: "user-secreto-1",
  applicantName: "Izac",
  storeName: "IZac shoppe",
  status: "PENDING",
  createdAt: "2026-01-01T00:00:00Z",
};

function baseState(overrides: Record<string, unknown> = {}) {
  return {
    user: admin,
    isAuthenticated: true,
    isAdmin: true,
    isSessionLoading: false,
    applications: [] as SellerApplicationResult[],
    pageData: null,
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
    approve: vi.fn(),
    isApproving: false,
    approveError: null,
    reject: vi.fn(),
    isRejecting: false,
    rejectError: null,
    mutationError: null,
    ...overrides,
  };
}

describe("Tela de solicitações de vendedor (admin)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAdminSellerApplications.mockReturnValue(baseState());
  });

  it("mostra carregamento da sessão", () => {
    mockUseAdminSellerApplications.mockReturnValue(
      baseState({ user: null, isAuthenticated: false, isAdmin: false, isSessionLoading: true }),
    );

    const html = renderToString(createElement(AdminSellerApplicationsView));
    expect(html).toContain("Carregando sessão");
  });

  it("exige login quando não autenticado", () => {
    mockUseAdminSellerApplications.mockReturnValue(
      baseState({ user: null, isAuthenticated: false, isAdmin: false }),
    );

    const html = renderToString(createElement(AdminSellerApplicationsView));
    expect(html).toContain("Acesso restrito");
    expect(html).toContain("Ir para login");
  });

  it("nega acesso a usuário sem papel ADMIN", () => {
    mockUseAdminSellerApplications.mockReturnValue(
      baseState({ user: { ...admin, role: "CONSUMER" }, isAdmin: false }),
    );

    const html = renderToString(createElement(AdminSellerApplicationsView));
    expect(html).toContain("Área exclusiva para administradores");
    expect(html).not.toContain("Aprovar");
  });

  it("lista solicitações pendentes com ações e filtro por status", () => {
    mockUseAdminSellerApplications.mockReturnValue(
      baseState({
        applications: [pending],
        pageData: { content: [pending], currentPage: 0, pageSize: 20, totalPages: 1, totalElements: 1 },
      }),
    );

    const html = renderToString(createElement(AdminSellerApplicationsView)).replace(
      /<!-- -->/g,
      "",
    );
    expect(html).toContain("Solicitações de vendedor");
    expect(html).toContain("Izac");
    expect(html).toContain("IZac shoppe");
    expect(html).toContain("PENDING");
    expect(html).not.toContain("user-secreto-1");
    expect(html).toContain("Aprovar");
    expect(html).toContain("Rejeitar");
    expect(html).toContain("Filtrar por status");
    expect(html).toContain("Pendente");
    expect(html).toContain("Aprovado");
    expect(html).toContain("Rejeitado");
  });

  it("exibe paginação quando há mais de uma página", () => {
    mockUseAdminSellerApplications.mockReturnValue(
      baseState({
        applications: [pending],
        pageData: { content: [pending], currentPage: 0, pageSize: 20, totalPages: 3, totalElements: 45 },
      }),
    );

    const html = renderToString(createElement(AdminSellerApplicationsView)).replace(
      /<!-- -->/g,
      "",
    );
    expect(html).toContain("Página 1 de 3");
    expect(html).toContain("Próxima");
  });

  it("exibe conflito 409 ao tentar revisar solicitação já analisada", () => {
    mockUseAdminSellerApplications.mockReturnValue(
      baseState({
        mutationError: new AppError("conflict", "A solicitação de vendedor já foi analisada.", {
          status: 409,
          code: "SELLER_APPLICATION_ALREADY_REVIEWED",
        }),
      }),
    );

    const html = renderToString(createElement(AdminSellerApplicationsView));
    expect(html).toContain("A solicitação de vendedor já foi analisada.");
  });

  it("campo de motivo da rejeição aceita até 500 caracteres", () => {
    const html = renderToString(
      createElement(RejectApplicationForm, {
        storeName: "IZac shoppe",
        reason: "Dados insuficientes",
        disabled: false,
        onChange: vi.fn(),
        onConfirm: vi.fn(),
      }),
    );

    expect(html).toContain("maxLength=\"500\"");
    expect(html).toContain("Dados insuficientes");
    expect(html).toContain("Confirmar rejeição");
  });
});
