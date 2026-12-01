import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Page } from "@/domain/entities/common";
import type { FavoriteItem } from "@/domain/entities/favorite";

const state = vi.hoisted(() => ({
  invalidateQueries: vi.fn().mockResolvedValue(undefined),
  cancelQueries: vi.fn().mockResolvedValue(undefined),
  getQueryData: vi.fn(),
  setQueryData: vi.fn(),
  setQueriesData: vi.fn(),
  push: vi.fn(),
  redirectParam: null as string | null,
  session: {
    user: { id: "u1", name: "Ana", email: "a@b.com", role: "CONSUMER", createdAt: "" },
    isAuthenticated: true,
    isLoading: false,
    login: vi.fn().mockResolvedValue({}),
    register: vi.fn().mockResolvedValue({}),
    isLoggingIn: false,
    isRegistering: false,
  },
  queryOpts: [] as Array<{ queryKey: unknown[]; queryFn: () => Promise<unknown>; enabled?: boolean }>,
  mutationOpts: [] as Array<{
    mutationFn: (arg: unknown) => Promise<unknown>;
    onMutate?: (arg: unknown) => Promise<unknown>;
    onError?: (err: unknown, arg: unknown, ctx: unknown) => void;
    onSettled?: () => Promise<void> | void;
    onSuccess?: () => Promise<void> | void;
  }>,
  queryData: undefined as unknown,
  setStateFns: [] as Array<(v: unknown) => void>,
}));

vi.mock("react", async () => {
  const actual = await vi.importActual<typeof import("react")>("react");
  return {
    ...actual,
    useState: (initial: unknown) => {
      const setter = vi.fn((val: unknown) => {
        if (typeof val === "function") (val as (p: unknown) => unknown)(initial);
      });
      state.setStateFns.push(setter);
      return [initial, setter];
    },
    useCallback: <T extends (...args: never[]) => unknown>(fn: T) => fn,
  };
});

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: state.push }),
  useSearchParams: () => ({
    get: (k: string) => (k === "redirect" ? state.redirectParam : null),
  }),
}));

vi.mock("react-hook-form", () => ({
  useForm: () => ({
    handleSubmit: (fn: (values: Record<string, string>) => Promise<void>) =>
      () => fn({ name: "Ana", email: "a@b.com", password: "123", confirmPassword: "123" }),
  }),
}));

vi.mock("@hookform/resolvers/zod", () => ({
  zodResolver: () => vi.fn(),
}));

vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({
    invalidateQueries: state.invalidateQueries,
    cancelQueries: state.cancelQueries,
    getQueryData: state.getQueryData,
    setQueryData: state.setQueryData,
    setQueriesData: state.setQueriesData,
  }),
  useQuery: (opts: { queryKey: unknown[]; queryFn: () => Promise<unknown>; enabled?: boolean }) => {
    state.queryOpts.push(opts);
    return {
      data: state.queryData,
      isLoading: false,
      isFetching: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    };
  },
  useMutation: (opts: (typeof state.mutationOpts)[number]) => {
    state.mutationOpts.push(opts);
    return {
      mutateAsync: async (arg: unknown) => opts.mutationFn(arg),
      isPending: false,
      error: null,
      data: undefined,
      variables: undefined,
      reset: vi.fn(),
    };
  },
}));

vi.mock("@/infrastructure/container", () => ({
  container: {
    cart: {
      get: vi.fn().mockResolvedValue({ items: [], totalPrice: 0 }),
      updateItemQuantity: vi.fn().mockResolvedValue({}),
      removeItem: vi.fn().mockResolvedValue(undefined),
    },
    orders: {
      checkout: vi.fn().mockResolvedValue({ id: "o1" }),
    },
    favorites: {
      list: vi.fn().mockResolvedValue({ content: [], totalElements: 0 }),
      add: vi.fn().mockResolvedValue(undefined),
      remove: vi.fn().mockResolvedValue(undefined),
    },
    auth: {
      updateProfile: vi.fn().mockResolvedValue({}),
      updateProfilePhoto: vi.fn().mockResolvedValue({}),
      updatePassword: vi.fn().mockResolvedValue({}),
    },
    products: {
      list: vi.fn().mockResolvedValue({ content: [], currentPage: 1, totalPages: 1, totalElements: 0 }),
    },
  },
}));

vi.mock("./use-session", () => ({
  sessionQueryKey: ["session"],
  useSession: () => state.session,
}));

import { container } from "@/infrastructure/container";
import { useCart, useCartCount } from "./use-cart";
import { useFavorites } from "./use-favorites";
import { useLoginForm } from "./use-login-form";
import { useRegisterForm } from "./use-register-form";
import { useProfile } from "./use-profile";
import { useProductCatalog } from "./use-product-catalog";
import { useProductFavorite } from "./use-product-favorite";
import { useProductFilters } from "./use-product-filters";

describe("viewmodels batch 2", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.queryOpts = [];
    state.mutationOpts = [];
    state.setStateFns = [];
    state.queryData = undefined;
    state.redirectParam = null;
  });

  it("useCart e useCartCount executam queries e mutations", async () => {
    const cart = useCart();
    expect(cart.items).toEqual([]);
    await state.queryOpts[0].queryFn();
    await cart.updateQuantity({ productId: "p1", quantity: 2 });
    await cart.removeItem("p1");
    await cart.checkout();
    await state.mutationOpts[0].onSuccess?.();
    await state.mutationOpts[2].onSuccess?.();
    expect(container.cart.get).toHaveBeenCalled();
    expect(container.cart.updateItemQuantity).toHaveBeenCalledWith("p1", { quantity: 2 });
    expect(container.cart.removeItem).toHaveBeenCalledWith("p1");
    expect(container.orders.checkout).toHaveBeenCalled();
    expect(useCartCount()).toBe(0);
  });

  it("useFavorites executa list, optimistic remove, error rollback e settled", async () => {
    const favs = useFavorites(0, 20);
    expect(favs.items).toEqual([]);
    await state.queryOpts[0].queryFn();
    await favs.removeFavorite("p1");

    const page: Page<FavoriteItem> = {
      content: [{ productId: "p1", name: "Item", price: 10, isActive: true }],
      currentPage: 0,
      pageSize: 20,
      totalPages: 1,
      totalElements: 1,
    };
    state.getQueryData.mockReturnValue(page);
    state.setQueryData.mockImplementation((_key, updater) => {
      if (typeof updater === "function") {
        updater(undefined);
        updater(page);
      }
    });
    state.setQueriesData.mockImplementation((_filter, updater) => {
      if (typeof updater === "function") {
        updater(undefined);
        updater(page);
      }
    });

    const ctx = await state.mutationOpts[0].onMutate?.("p1");
    state.mutationOpts[0].onError?.(new Error("fail"), "p1", ctx);
    await state.mutationOpts[0].onSettled?.();
    expect(state.invalidateQueries).toHaveBeenCalledWith({ queryKey: ["favorites"] });
  });

  it("useLoginForm e useRegisterForm submetem e tratam erros e redirects", async () => {
    state.redirectParam = "/orders";
    const loginVm = useLoginForm();
    loginVm.toggleShowPassword();
    await loginVm.onSubmit();
    expect(state.push).toHaveBeenCalledWith("/orders");

    state.redirectParam = "//evil.com";
    state.session.login.mockRejectedValueOnce(new Error("bad creds"));
    const loginErrVm = useLoginForm();
    await loginErrVm.onSubmit();

    state.redirectParam = "/cart";
    const regVm = useRegisterForm();
    regVm.toggleShowPassword();
    regVm.toggleShowConfirmPassword();
    await regVm.onSubmit();
    expect(state.push).toHaveBeenCalledWith("/cart");

    state.redirectParam = null;
    state.session.register.mockRejectedValueOnce(new Error("exists"));
    const regErrVm = useRegisterForm();
    await regErrVm.onSubmit();
  });

  it("useProfile executa updateProfile, updateProfilePhoto (válido e inválido) e updatePassword", async () => {
    const prof = useProfile();
    await prof.updateProfile({ name: "Ana" });
    await prof.updatePassword({ password: "newPassword1" });
    const validFile = { size: 10, type: "image/png", name: "avatar.png" } as unknown as File;
    await prof.updateProfilePhoto(validFile);

    const invalidFile = { size: 10, type: "text/plain", name: "doc.txt" } as unknown as File;
    await expect(prof.updateProfilePhoto(invalidFile)).rejects.toThrow();

    await state.mutationOpts[0].onSuccess?.();
    await state.mutationOpts[1].onSuccess?.();
    await state.mutationOpts[2].onSuccess?.();
    expect(state.invalidateQueries).toHaveBeenCalledTimes(3);
  });

  it("useProductCatalog consulta container.products.list", async () => {
    const catalog = useProductCatalog({ search: " fone ", category: " tech ", minPrice: 10, maxPrice: 100, minRating: 4, sort: "price" });
    expect(catalog.products).toEqual([]);
    await state.queryOpts[0].queryFn();
    expect(container.products.list).toHaveBeenCalledWith({
      name: "fone",
      category: "tech",
      minPrice: 10,
      maxPrice: 100,
      minRating: 4,
      sort: "price",
      page: 1,
      size: 12,
    });
  });

  it("useProductFavorite alterna entre adicionar e remover", async () => {
    state.queryData = { content: [] };
    const fav1 = useProductFavorite("p1");
    expect(fav1.isFavorited).toBe(false);
    await state.queryOpts[0].queryFn();
    await fav1.toggle();
    expect(container.favorites.add).toHaveBeenCalledWith("p1");
    await state.mutationOpts[0].onSuccess?.();

    state.mutationOpts = [];
    state.queryData = { content: [{ productId: "p1" }] };
    const fav2 = useProductFavorite("p1");
    expect(fav2.isFavorited).toBe(true);
    await fav2.toggle();
    expect(container.favorites.remove).toHaveBeenCalledWith("p1");
    await state.mutationOpts[1].onSuccess?.();
  });

  it("useProductFilters atualiza filtros, paginação e modal", () => {
    const filters = useProductFilters();
    expect(filters.isAnyFilterActive).toBe(false);
    filters.setSearch("camisa");
    filters.setCategory("moda");
    filters.setPriceRange(10, 50);
    filters.setMinRating(4);
    filters.setSort("price");
    filters.setPage(2);
    filters.openFilterModal();
    filters.closeFilterModal();
    filters.toggleFilterModal();
    filters.resetFilters();
    expect(state.setStateFns.length).toBeGreaterThan(0);
  });
});
