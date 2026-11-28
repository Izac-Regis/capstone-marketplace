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

const state = vi.hoisted(() => ({
  session: {
    user: null as User | null,
    isAuthenticated: false,
    isLoading: false,
  },
  queryOptions: null as QueryOptions | null,
  approveOptions: null as MutationOptions<string> | null,
  rejectOptions: null as MutationOptions<{ id: string; reason?: string }> | null,
  invalidateQueries: vi.fn<() => Promise<void>>(),
  list: vi.fn<() => Promise<unknown>>(),
  approve: vi.fn<() => Promise<unknown>>(),
  reject: vi.fn<() => Promise<unknown>>(),
}));

vi.mock("./use-session", () => ({
  useSession: () => state.session,
}));

vi.mock("@/infrastructure/container", () => ({
  container: {
    adminSellerApplication: {
      list: state.list,
      approve: state.approve,
      reject: state.reject,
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
      isError: false,
      error: null,
      refetch: vi.fn(),
    };
  },
  useMutation: <TInput,>(options: MutationOptions<TInput>) => {
    if (typeof (options.mutationFn as (input: TInput) => Promise<unknown>) === "function") {
      if (state.approveOptions === null) {
        state.approveOptions = options as MutationOptions<string>;
      } else {
        state.rejectOptions = options as MutationOptions<{ id: string; reason?: string }>;
      }
    }
    return { mutateAsync: vi.fn(), isPending: false, error: null };
  },
}));

import { useAdminSellerApplications } from "./use-admin-seller-applications";

const admin = {
  id: "admin-1",
  name: "Admin",
  email: "admin@test.com",
  role: "ADMIN",
  createdAt: "2026-01-01T00:00:00Z",
} as User;

const consumer = { ...admin, id: "user-1", role: "CONSUMER" } as User;

describe("useAdminSellerApplications", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.session = { user: null, isAuthenticated: false, isLoading: false };
    state.queryOptions = null;
    state.approveOptions = null;
    state.rejectOptions = null;
  });

  it("não consulta a lista sem sessão autenticada", () => {
    const result = useAdminSellerApplications();

    expect(result.isAdmin).toBe(false);
    expect(state.queryOptions?.enabled).toBe(false);
  });

  it("não consulta a lista para usuário sem papel ADMIN", () => {
    state.session = { user: consumer, isAuthenticated: true, isLoading: false };
    useAdminSellerApplications();

    expect(state.queryOptions?.enabled).toBe(false);
  });

  it("consulta a lista apenas para ADMIN, com status e paginação", async () => {
    state.session = { user: admin, isAuthenticated: true, isLoading: false };
    state.list.mockResolvedValueOnce({ content: [] });
    const result = useAdminSellerApplications("PENDING", 1, 10);

    expect(result.isAdmin).toBe(true);
    expect(state.queryOptions?.enabled).toBe(true);
    expect(state.queryOptions?.queryKey).toEqual([
      "admin-seller-applications",
      "PENDING",
      1,
      10,
    ]);
    await state.queryOptions?.queryFn();
    expect(state.list).toHaveBeenCalledWith({ status: "PENDING", page: 1, size: 10 });
  });

  it("aprova solicitação e invalida a lista em cascata", async () => {
    state.session = { user: admin, isAuthenticated: true, isLoading: false };
    state.approve.mockResolvedValueOnce({ id: "app-1", status: "APPROVED" });
    useAdminSellerApplications();

    await expect(state.approveOptions?.mutationFn("app-1")).resolves.toEqual({
      id: "app-1",
      status: "APPROVED",
    });
    expect(state.approve).toHaveBeenCalledWith("app-1");
    await state.approveOptions?.onSuccess?.();
    expect(state.invalidateQueries).toHaveBeenCalledWith({
      queryKey: ["admin-seller-applications"],
    });
  });

  it("rejeita solicitação com motivo e invalida a lista em cascata", async () => {
    state.session = { user: admin, isAuthenticated: true, isLoading: false };
    state.reject.mockResolvedValueOnce({ id: "app-1", status: "REJECTED" });
    useAdminSellerApplications();

    await expect(
      state.rejectOptions?.mutationFn({ id: "app-1", reason: "Dados insuficientes" }),
    ).resolves.toEqual({ id: "app-1", status: "REJECTED" });
    expect(state.reject).toHaveBeenCalledWith("app-1", "Dados insuficientes");
    await state.rejectOptions?.onSuccess?.();
    expect(state.invalidateQueries).toHaveBeenCalledWith({
      queryKey: ["admin-seller-applications"],
    });
  });
});
