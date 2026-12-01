import { beforeEach, describe, expect, it, vi } from "vitest";
import type { User } from "@/domain/entities/user";

const state = vi.hoisted(() => ({
  session: {
    user: { id: "s1", name: "Loja", email: "l@test.com", role: "SELLER", createdAt: "" } as User | null,
    isAuthenticated: true,
    isLoading: false,
  },
  queryOpts: [] as Array<{ queryKey: unknown[]; queryFn: () => Promise<unknown>; enabled?: boolean }>,
  mutationOpts: [] as Array<{ mutationFn: (arg: unknown) => Promise<unknown>; onSuccess?: () => void }>,
  invalidateQueries: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("./use-session", () => ({
  useSession: () => state.session,
}));

vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: state.invalidateQueries }),
  useQuery: (opts: { queryKey: unknown[]; queryFn: () => Promise<unknown>; enabled?: boolean }) => {
    state.queryOpts.push(opts);
    return { data: undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: vi.fn() };
  },
  useMutation: (opts: { mutationFn: (arg: unknown) => Promise<unknown>; onSuccess?: () => void }) => {
    state.mutationOpts.push(opts);
    return { mutateAsync: opts.mutationFn, isPending: false, error: null, variables: undefined, reset: vi.fn() };
  },
}));

vi.mock("@/infrastructure/container", () => ({
  container: {
    orders: {
      listBuyerOrders: vi.fn().mockResolvedValue({ content: [] }),
      getBuyerOrder: vi.fn().mockResolvedValue({ id: "o1" }),
      listSellerOrders: vi.fn().mockResolvedValue({ content: [] }),
      getSellerOrder: vi.fn().mockResolvedValue({ id: "o1" }),
    },
    products: {
      list: vi.fn().mockResolvedValue({ content: [], totalElements: 0 }),
      update: vi.fn().mockResolvedValue({}),
      patch: vi.fn().mockResolvedValue({}),
      uploadImages: vi.fn().mockResolvedValue({}),
      deleteImage: vi.fn().mockResolvedValue({}),
    },
  },
}));

import { container } from "@/infrastructure/container";
import { useBuyerOrderDetail, useBuyerOrders } from "./use-orders";
import { useSellerProducts } from "./use-seller-products";

describe("viewmodels gaps", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.queryOpts = [];
    state.mutationOpts = [];
  });

  it("useBuyerOrders e useBuyerOrderDetail executam queryFn", async () => {
    useBuyerOrders(1, 10);
    await state.queryOpts[0].queryFn();
    expect(container.orders.listBuyerOrders).toHaveBeenCalledWith(1, 10);

    useBuyerOrderDetail("o1");
    await state.queryOpts[1].queryFn();
    expect(container.orders.getBuyerOrder).toHaveBeenCalledWith("o1");
  });

  it("useSellerProducts executa inactivate, activate, uploadImages e deleteImage", async () => {
    const vm = useSellerProducts();
    await vm.inactivate("p1");
    await vm.activate("p1");
    await vm.uploadImages("p1", []);
    await vm.deleteImage("p1", "http://img");
    expect(container.products.patch).toHaveBeenCalledWith("p1", { isActive: false });
    expect(container.products.patch).toHaveBeenCalledWith("p1", { isActive: true });
    expect(container.products.uploadImages).toHaveBeenCalledWith("p1", []);
    expect(container.products.deleteImage).toHaveBeenCalledWith("p1", "http://img");
  });
});
