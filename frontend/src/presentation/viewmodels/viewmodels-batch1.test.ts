import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  invalidateQueries: vi.fn().mockResolvedValue(undefined),
  setQueryData: vi.fn(),
  queryOpts: [] as Array<{ queryKey: unknown[]; queryFn: () => Promise<unknown>; enabled?: boolean }>,
  mutationOpts: [] as Array<{ mutationFn: (arg: unknown) => Promise<unknown>; onSuccess?: () => Promise<void> | void }>,
  queryReturn: { data: undefined as unknown, isLoading: false, isError: false, error: null as unknown, refetch: vi.fn() },
  cartMock: {
    user: null,
    isAuthenticated: false,
    isSessionLoading: false,
    items: [],
    totalPrice: 0,
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  },
}));

vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({
    invalidateQueries: state.invalidateQueries,
    setQueryData: state.setQueryData,
  }),
  useQuery: (opts: { queryKey: unknown[]; queryFn: () => Promise<unknown>; enabled?: boolean }) => {
    state.queryOpts.push(opts);
    return state.queryReturn;
  },
  useMutation: (opts: { mutationFn: (arg: unknown) => Promise<unknown>; onSuccess?: () => Promise<void> | void }) => {
    state.mutationOpts.push(opts);
    return {
      mutateAsync: opts.mutationFn,
      isPending: false,
      error: null,
      isSuccess: false,
      data: undefined,
      reset: vi.fn(),
    };
  },
}));

vi.mock("@/infrastructure/container", () => ({
  container: {
    cart: { addItem: vi.fn().mockResolvedValue({}) },
    sellerApplication: {
      apply: vi.fn().mockResolvedValue({ id: "sa1" }),
      getMine: vi.fn().mockResolvedValue(null),
    },
    categories: { list: vi.fn().mockResolvedValue([]) },
    orders: { checkout: vi.fn().mockResolvedValue({ id: "o1" }) },
    auth: {
      getSession: vi.fn().mockResolvedValue(null),
      login: vi.fn().mockResolvedValue({}),
      register: vi.fn().mockResolvedValue({}),
      logout: vi.fn().mockResolvedValue(undefined),
    },
  },
}));

vi.mock("./use-cart", () => ({
  cartQueryKey: ["cart"],
  useCart: () => state.cartMock,
}));

import { container } from "@/infrastructure/container";
import { useAddToCart } from "./use-add-to-cart";
import { useBecomeSeller } from "./use-become-seller";
import { useCategories } from "./use-categories";
import { useCheckout } from "./use-checkout";
import { useSellerApplicationStatus } from "./use-seller-application-status";
import { useSession } from "./use-session";

describe("viewmodels batch 1", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.queryOpts = [];
    state.mutationOpts = [];
    state.queryReturn = { data: undefined, isLoading: false, isError: false, error: null, refetch: vi.fn() };
  });

  it("useAddToCart executa mutation e invalida cart", async () => {
    const res = useAddToCart();
    await res.addToCart({ productId: "p1", quantity: 1 });
    expect(container.cart.addItem).toHaveBeenCalledWith({ productId: "p1", quantity: 1 });
    await state.mutationOpts[0].onSuccess?.();
    expect(state.invalidateQueries).toHaveBeenCalledWith({ queryKey: ["cart"] });
  });

  it("useBecomeSeller executa apply e invalida session + status", async () => {
    const res = useBecomeSeller();
    await res.apply({ storeName: "Loja", description: "Desc" });
    expect(container.sellerApplication.apply).toHaveBeenCalled();
    await state.mutationOpts[0].onSuccess?.();
    expect(state.invalidateQueries).toHaveBeenCalledTimes(2);
  });

  it("useCategories consulta container.categories.list", async () => {
    const res = useCategories();
    expect(res.categories).toEqual([]);
    await state.queryOpts[0].queryFn();
    expect(container.categories.list).toHaveBeenCalled();
  });

  it("useCheckout executa checkout e invalida cart + orders", async () => {
    const res = useCheckout();
    await res.confirmCheckout({ paymentMethod: "PIX" });
    expect(container.orders.checkout).toHaveBeenCalledWith({ paymentMethod: "PIX" });
    await state.mutationOpts[0].onSuccess?.();
    expect(state.invalidateQueries).toHaveBeenCalledWith({ queryKey: ["cart"] });
    expect(state.invalidateQueries).toHaveBeenCalledWith({ queryKey: ["orders"] });
  });

  it("useSellerApplicationStatus consulta getMine e formata erro", async () => {
    state.queryReturn.error = new Error("boom");
    const res = useSellerApplicationStatus(true);
    expect(res.error).toBeTruthy();
    await state.queryOpts[0].queryFn();
    expect(container.sellerApplication.getMine).toHaveBeenCalled();
  });

  it("useSession executa getSession, login, register e logout", async () => {
    const res = useSession();
    expect(res.isAuthenticated).toBe(false);
    await state.queryOpts[0].queryFn();
    await res.login({ email: "a@b.com", password: "123" });
    await res.register({ name: "A", email: "a@b.com", password: "123" });
    await res.logout();
    await state.mutationOpts[0].onSuccess?.();
    await state.mutationOpts[1].onSuccess?.();
    state.mutationOpts[2].onSuccess?.();
    expect(state.invalidateQueries).toHaveBeenCalledWith({ queryKey: ["session"] });
    expect(state.setQueryData).toHaveBeenCalledWith(["session"], null);
  });
});
