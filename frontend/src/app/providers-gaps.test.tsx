import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { AppError } from "@/domain/errors/app-error";

const captured = vi.hoisted(() => ({
  queryClientConfig: null as {
    defaultOptions?: {
      queries?: { retry?: (count: number, err: unknown) => boolean };
    };
  } | null,
}));

vi.mock("@tanstack/react-query", () => ({
  QueryClient: class {
    constructor(config: typeof captured.queryClientConfig) {
      captured.queryClientConfig = config;
    }
  },
  QueryClientProvider: ({ children }: { children: React.ReactNode }) => createElement("div", null, children),
}));

import { Providers } from "@/app/providers";

describe("Providers retry policy", () => {
  it("não retenta erros 4xx (unauthorized/forbidden/not-found/validation) e retenta até 2x outros erros", () => {
    renderToString(createElement(Providers, null, "App"));
    const retry = captured.queryClientConfig?.defaultOptions?.queries?.retry;
    expect(retry).toBeDefined();
    expect(retry?.(0, new AppError("unauthorized", "401"))).toBe(false);
    expect(retry?.(0, new AppError("forbidden", "403"))).toBe(false);
    expect(retry?.(0, new AppError("not-found", "404"))).toBe(false);
    expect(retry?.(0, new AppError("validation", "400"))).toBe(false);
    expect(retry?.(0, new AppError("network", "net"))).toBe(true);
    expect(retry?.(1, new Error("other"))).toBe(true);
    expect(retry?.(2, new Error("other"))).toBe(false);
  });
});
