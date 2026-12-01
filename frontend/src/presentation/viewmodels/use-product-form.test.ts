import { beforeEach, describe, expect, it, vi } from "vitest";
import { ImageUploadFailedError } from "./product-submission";

const state = vi.hoisted(() => ({
  invalidateQueries: vi.fn().mockResolvedValue(undefined),
  resetFormMock: vi.fn(),
  mutationOpts: [] as Array<{
    mutationFn: (arg: unknown) => Promise<unknown>;
    onSuccess?: (res: unknown, arg: unknown) => void;
    onError?: (err: unknown) => void;
  }>,
  stateValues: [] as unknown[],
}));

vi.mock("react", async () => {
  const actual = await vi.importActual<typeof import("react")>("react");
  let idx = 0;
  return {
    ...actual,
    useState: (initial: unknown) => {
      const val = idx < state.stateValues.length ? state.stateValues[idx] : initial;
      idx++;
      return [val, vi.fn()];
    },
  };
});

vi.mock("react-hook-form", () => ({
  useForm: () => ({
    handleSubmit: (fn: (v: unknown) => Promise<void>) => () =>
      fn({ name: "P", category: "c", price: 10, stock: 1, description: "D", images: [] }),
    reset: state.resetFormMock,
  }),
}));

vi.mock("@hookform/resolvers/zod", () => ({
  zodResolver: () => vi.fn(),
}));

vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: state.invalidateQueries }),
  useMutation: (opts: (typeof state.mutationOpts)[number]) => {
    state.mutationOpts.push(opts);
    return {
      mutateAsync: vi.fn().mockRejectedValueOnce(new Error("fail")).mockResolvedValue({}),
      mutate: vi.fn(),
      isPending: false,
      isSuccess: false,
      reset: vi.fn(),
    };
  },
}));

vi.mock("@/infrastructure/container", () => ({
  container: {
    products: {
      create: vi.fn().mockResolvedValue({ id: "p1" }),
      uploadImages: vi.fn().mockResolvedValue({ productId: "p1", images: ["u1"] }),
    },
  },
}));

import { useProductForm } from "./use-product-form";

describe("useProductForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.mutationOpts = [];
    state.stateValues = [];
  });

  it("cobre submissão, sucesso, erro de upload, retryUpload e resetForm", async () => {
    const vm = useProductForm();
    await vm.submitProduct();
    await vm.submitProduct();

    await state.mutationOpts[0].mutationFn({ name: "P", category: "c", price: 10, stock: 1, description: "D", images: [] });
    state.mutationOpts[0].onSuccess?.({ productId: "p1", images: ["u1"] }, {});
    state.mutationOpts[0].onError?.(new ImageUploadFailedError("p1", [], new Error("up")));
    state.mutationOpts[0].onError?.(new Error("other"));

    await state.mutationOpts[1].mutationFn({ productId: "p1", files: [] });
    state.mutationOpts[1].onSuccess?.({ images: ["u1"] }, { productId: "p1", files: [] });
    state.mutationOpts[1].onError?.(new Error("retry fail"));

    vm.retryUpload();
    vm.resetForm();
    expect(state.resetFormMock).toHaveBeenCalled();

    // Com uploadRetry preenchido (4º useState)
    state.mutationOpts = [];
    state.stateValues = [null, null, [], { productId: "p1", files: [] }];
    const vmWithRetry = useProductForm();
    vmWithRetry.retryUpload();
  });
});
