import { beforeEach, describe, expect, it, vi } from "vitest";
import type { User } from "@/domain/entities/user";

type QueryOptions = {
  queryKey: readonly unknown[];
  queryFn: () => Promise<unknown>;
  enabled?: boolean;
};

type MutationOptions<TInput> = {
  mutationFn: (input: TInput) => Promise<unknown>;
  onSuccess?: () => Promise<void>;
};

type EditValues = {
  name: string;
  description?: string;
  price: number;
  stock: number;
  isActive: boolean;
};

const state = vi.hoisted(() => ({
  session: {
    user: null as User | null,
    isAuthenticated: false,
    isLoading: false,
  },
  queryOptions: null as QueryOptions | null,
  mutations: [] as MutationOptions<unknown>[],
  invalidateQueries: vi.fn<() => Promise<void>>(),
  list: vi.fn<() => Promise<unknown>>(),
  update: vi.fn<() => Promise<unknown>>(),
  patch: vi.fn<() => Promise<unknown>>(),
}));

vi.mock("./use-session", () => ({
  useSession: () => state.session,
}));

vi.mock("@/infrastructure/container", () => ({
  container: {
    products: {
      list: state.list,
      update: state.update,
      patch: state.patch,
    },
  },
}));

vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: state.invalidateQueries }),
  useQuery: (options: QueryOptions) => {
    state.queryOptions = options;
    return {
      data: undefined,
      isLoading: false,
      isFetching: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    };
  },
  useMutation: <TInput,>(options: MutationOptions<TInput>) => {
    state.mutations.push(options as unknown as MutationOptions<unknown>);
    return {
      mutateAsync: vi.fn(),
      isPending: false,
      error: null,
      variables: undefined,
      reset: vi.fn(),
    };
  },
}));

import { useSellerProducts } from "./use-seller-products";

const seller = {
  id: "seller-1",
  name: "Loja",
  email: "loja@test.com",
  role: "SELLER",
  createdAt: "2026-01-01T00:00:00Z",
} as User;

const consumer = { ...seller, id: "user-1", role: "CONSUMER" } as User;

const callMutation = async <TInput,>(index: number, input: TInput) => {
  const mutation = state.mutations[index];
  const mutationFn = mutation?.mutationFn as (value: TInput) => Promise<unknown>;
  return mutationFn(input);
};

describe("useSellerProducts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.session = { user: null, isAuthenticated: false, isLoading: false };
    state.queryOptions = null;
    state.mutations = [];
  });

  it("não consulta a lista sem papel de vendedor", () => {
    state.session = { user: consumer, isAuthenticated: true, isLoading: false };

    useSellerProducts();

    expect(state.queryOptions?.enabled).toBe(false);
  });

  it("busca apenas os produtos do vendedor, com filtro de nome", async () => {
    state.session = { user: seller, isAuthenticated: true, isLoading: false };
    state.list.mockResolvedValueOnce({ content: [], totalElements: 0 });

    useSellerProducts({ search: "  teclado  " });

    expect(state.queryOptions?.enabled).toBe(true);
    expect(state.queryOptions?.queryKey).toEqual([
      "seller-products",
      "seller-1",
      "teclado",
    ]);
    await state.queryOptions?.queryFn();
    expect(state.list).toHaveBeenCalledWith({
      sellerId: "seller-1",
      name: "teclado",
      page: 1,
      size: 50,
    });
  });

  it("envia apenas os dados aceitos pelo PUT e invalida as listagens", async () => {
    state.session = { user: seller, isAuthenticated: true, isLoading: false };
    state.update.mockResolvedValueOnce({ id: "prod-1" });
    useSellerProducts();

    await callMutation<{ productId: string; values: EditValues }>(0, {
      productId: "prod-1",
      values: {
        name: "  Teclado RGB  ",
        description: "  Switches táteis  ",
        price: 399,
        stock: 8,
        isActive: false,
      },
    });

    expect(state.update).toHaveBeenCalledWith("prod-1", {
      name: "Teclado RGB",
      description: "Switches táteis",
      price: 399,
      stock: 8,
      isActive: false,
    });

    await state.mutations[0]?.onSuccess?.();
    expect(state.invalidateQueries).toHaveBeenCalledWith({
      queryKey: ["seller-products"],
    });
    expect(state.invalidateQueries).toHaveBeenCalledWith({
      queryKey: ["products"],
    });
  });

  it("usa PATCH para pausar e reativar o produto", async () => {
    state.session = { user: seller, isAuthenticated: true, isLoading: false };
    state.patch.mockResolvedValue({ id: "prod-1" });
    useSellerProducts();

    await callMutation<{ productId: string; isActive: boolean }>(1, {
      productId: "prod-1",
      isActive: false,
    });
    await callMutation<{ productId: string; isActive: boolean }>(1, {
      productId: "prod-1",
      isActive: true,
    });

    expect(state.patch).toHaveBeenNthCalledWith(1, "prod-1", { isActive: false });
    expect(state.patch).toHaveBeenNthCalledWith(2, "prod-1", { isActive: true });

    await state.mutations[1]?.onSuccess?.();
    expect(state.invalidateQueries).toHaveBeenCalledWith({
      queryKey: ["products"],
    });
  });
});
