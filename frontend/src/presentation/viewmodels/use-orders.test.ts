import { beforeEach, describe, expect, it, vi } from "vitest";
import type { User } from "@/domain/entities/user";

type QueryOptions = {
  queryKey: readonly unknown[];
  queryFn: () => Promise<unknown>;
  enabled?: boolean;
};

const state = vi.hoisted(() => ({
  session: {
    user: null as User | null,
    isAuthenticated: false,
    isLoading: false,
  },
  options: null as QueryOptions | null,
  listSellerOrders: vi.fn<() => Promise<unknown>>(),
  getSellerOrder: vi.fn<() => Promise<unknown>>(),
  listBuyerOrders: vi.fn<() => Promise<unknown>>(),
}));

vi.mock("./use-session", () => ({
  useSession: () => state.session,
}));

vi.mock("@/infrastructure/container", () => ({
  container: {
    orders: {
      listSellerOrders: state.listSellerOrders,
      getSellerOrder: state.getSellerOrder,
      listBuyerOrders: state.listBuyerOrders,
    },
  },
}));

vi.mock("@tanstack/react-query", () => ({
  useQuery: (options: QueryOptions) => {
    state.options = options;
    return {
      data: undefined,
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    };
  },
}));

import { useBuyerOrders, useSellerOrderDetail, useSellerOrders } from "./use-orders";

describe("useSellerOrders", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.options = null;
    state.session = { user: null, isAuthenticated: false, isLoading: false };
  });

  it("não consulta /v1/orders/seller sem sessão autenticada (evita 401)", () => {
    const result = useSellerOrders();

    expect(result.isSeller).toBe(false);
    expect(result.isAuthenticated).toBe(false);
    expect(state.options?.enabled).toBe(false);
  });

  it("não consulta /v1/orders/seller para CONSUMER (evita 403)", () => {
    state.session = {
      user: { id: "u-1", name: "Ana", email: "ana@teste.com", role: "CONSUMER", createdAt: "2026-01-01T00:00:00Z" } as User,
      isAuthenticated: true,
      isLoading: false,
    };

    const result = useSellerOrders();

    expect(result.isSeller).toBe(false);
    expect(state.options?.enabled).toBe(false);
  });

  it("consulta /v1/orders/seller apenas para SELLER autenticado", async () => {
    state.session = {
      user: { id: "u-2", name: "Loja", email: "loja@teste.com", role: "SELLER", createdAt: "2026-01-01T00:00:00Z" } as User,
      isAuthenticated: true,
      isLoading: false,
    };
    state.listSellerOrders.mockResolvedValueOnce({ content: [] });

    const result = useSellerOrders(1, 10);

    expect(result.isSeller).toBe(true);
    expect(state.options?.enabled).toBe(true);
    expect(state.options?.queryKey).toEqual(["orders", "seller", 1, 10]);
    await state.options?.queryFn();
    expect(state.listSellerOrders).toHaveBeenCalledWith(1, 10);
  });

  it("consulta pedidos do comprador apenas com sessão autenticada", () => {
    useBuyerOrders();

    expect(state.options?.queryKey).toEqual(["orders", "buyer", 0, 20]);
    expect(state.options?.enabled).toBe(false);
  });
});

describe("useSellerOrderDetail", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.options = null;
    state.session = { user: null, isAuthenticated: false, isLoading: false };
  });

  it("não consulta detalhe do vendedor sem papel SELLER", () => {
    state.session = {
      user: {
        id: "u-1",
        name: "Ana",
        email: "ana@teste.com",
        role: "CONSUMER",
        createdAt: "2026-01-01T00:00:00Z",
      } as User,
      isAuthenticated: true,
      isLoading: false,
    };

    const result = useSellerOrderDetail("order-1");

    expect(result.isSeller).toBe(false);
    expect(state.options?.enabled).toBe(false);
  });

  it("consulta /v1/orders/seller/{orderId} para SELLER autenticado", async () => {
    state.session = {
      user: {
        id: "u-2",
        name: "Loja",
        email: "loja@teste.com",
        role: "SELLER",
        createdAt: "2026-01-01T00:00:00Z",
      } as User,
      isAuthenticated: true,
      isLoading: false,
    };
    state.getSellerOrder.mockResolvedValueOnce({ requestId: "order-1" });

    const result = useSellerOrderDetail("order-1");

    expect(result.isSeller).toBe(true);
    expect(state.options?.enabled).toBe(true);
    expect(state.options?.queryKey).toEqual(["orders", "seller", "order-1"]);
    await state.options?.queryFn();
    expect(state.getSellerOrder).toHaveBeenCalledWith("order-1");
  });
});
