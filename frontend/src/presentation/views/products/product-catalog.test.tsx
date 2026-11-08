// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Product } from "@/domain/entities/product";
import { ProductCatalog } from "./product-catalog";

const mocks = vi.hoisted(() => ({
  useProductCatalog: vi.fn(),
  useProductCategories: vi.fn(),
  setFilters: vi.fn(),
  setSort: vi.fn(),
  setPage: vi.fn(),
  retry: vi.fn(),
}));

vi.mock("@/presentation/viewmodels/use-product-catalog", () => ({
  useProductCatalog: mocks.useProductCatalog,
}));

vi.mock("@/presentation/viewmodels/use-product-categories", () => ({
  useProductCategories: mocks.useProductCategories,
}));

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));

const product: Product = {
  id: "p1",
  name: "Tênis Runner",
  description: "Leve e confortável",
  price: 199.9,
  stock: 4,
  category: "Calçados",
  images: [],
  createdAt: "2026-01-01T00:00:00Z",
  sellerId: "s1",
};

function setupCatalog(overrides: Record<string, unknown> = {}) {
  mocks.useProductCatalog.mockReturnValue({
    query: { filters: {}, sort: "-createdAt", page: 1, size: 12 },
    items: [],
    meta: { totalItems: 0, totalPages: 0, currentPage: 1, pageSize: 12 },
    isLoading: false,
    isFetching: false,
    error: null,
    retry: mocks.retry,
    setFilters: mocks.setFilters,
    setSort: mocks.setSort,
    setPage: mocks.setPage,
    ...overrides,
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.useProductCategories.mockReturnValue({
    categories: ["Calçados", "Móveis"],
    isLoading: false,
  });
});

afterEach(cleanup);

describe("ProductCatalog", () => {
  it("mostra o esqueleto durante o carregamento", () => {
    setupCatalog({ isLoading: true });

    render(<ProductCatalog />);

    expect(screen.getByText("Carregando produtos…")).toBeInTheDocument();
    expect(screen.queryByText(product.name)).not.toBeInTheDocument();
  });

  it("lista os produtos e o total encontrado", () => {
    setupCatalog({
      items: [product],
      meta: { totalItems: 1, totalPages: 1, currentPage: 1, pageSize: 12 },
    });

    render(<ProductCatalog />);

    expect(screen.getByText("Tênis Runner")).toBeInTheDocument();
    expect(screen.getByText("1 produto(s) encontrado(s)")).toBeInTheDocument();
    expect(screen.getByText(/199,90/)).toBeInTheDocument();
  });

  it("mostra o estado vazio sem filtros", () => {
    setupCatalog();

    render(<ProductCatalog />);

    expect(screen.getByText("Nenhum produto encontrado")).toBeInTheDocument();
    expect(screen.getByText("Não há produtos disponíveis no momento.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Limpar filtros" })).not.toBeInTheDocument();
  });

  it("oferece limpar os filtros quando o estado vazio tem filtros ativos", async () => {
    const user = userEvent.setup();
    setupCatalog({
      query: { filters: { category: "Calçados" }, sort: "-createdAt", page: 1, size: 12 },
    });

    render(<ProductCatalog />);

    expect(screen.getByText("Tente ajustar ou limpar os filtros aplicados.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Limpar filtros" }));

    expect(mocks.setFilters).toHaveBeenCalledWith({});
  });

  it("mostra o erro e permite tentar novamente", async () => {
    const user = userEvent.setup();
    setupCatalog({ error: new Error("falhou") });

    render(<ProductCatalog />);

    expect(screen.getByRole("alert")).toHaveTextContent("Não foi possível carregar os produtos");
    expect(screen.getByText("Algo deu errado. Tente novamente em instantes.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));

    expect(mocks.retry).toHaveBeenCalled();
  });

  it("valida o intervalo de preço e aplica os filtros", async () => {
    const user = userEvent.setup();
    setupCatalog({
      items: [product],
      meta: { totalItems: 1, totalPages: 1, currentPage: 1, pageSize: 12 },
    });

    render(<ProductCatalog />);

    await user.click(screen.getByLabelText("Calçados"));

    const minPrice = screen.getByLabelText("Mínimo");
    const maxPrice = screen.getByLabelText("Máximo");

    await user.type(minPrice, "100");
    await user.type(maxPrice, "50");

    expect(screen.getByText("O máximo deve ser maior ou igual ao mínimo.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Aplicar filtros" })).toBeDisabled();

    await user.clear(maxPrice);
    await user.type(maxPrice, "500");

    expect(screen.getByRole("button", { name: "Aplicar filtros" })).toBeEnabled();

    await user.click(screen.getByRole("button", { name: "Aplicar filtros" }));

    expect(mocks.setFilters).toHaveBeenCalledWith({
      category: "Calçados",
      minPrice: 100,
      maxPrice: 500,
    });
  });

  it("busca pelo nome mantendo os filtros atuais", async () => {
    const user = userEvent.setup();
    setupCatalog({
      query: { filters: { category: "Móveis" }, sort: "-createdAt", page: 1, size: 12 },
      items: [product],
      meta: { totalItems: 1, totalPages: 1, currentPage: 1, pageSize: 12 },
    });

    render(<ProductCatalog />);

    await user.type(screen.getByRole("searchbox", { name: "Buscar produtos por nome" }), "mesa");
    await user.click(screen.getByRole("button", { name: "Buscar" }));

    expect(mocks.setFilters).toHaveBeenCalledWith({ category: "Móveis", name: "mesa" });
  });

  it("altera a ordenação", async () => {
    const user = userEvent.setup();
    setupCatalog({
      items: [product],
      meta: { totalItems: 1, totalPages: 1, currentPage: 1, pageSize: 12 },
    });

    render(<ProductCatalog />);

    await user.selectOptions(screen.getByLabelText("Ordenar por"), "price");

    expect(mocks.setSort).toHaveBeenCalledWith("price");
  });
});
