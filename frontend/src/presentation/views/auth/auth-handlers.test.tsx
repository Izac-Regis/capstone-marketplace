import { describe, expect, it, vi } from "vitest";
import { isValidElement, type ReactNode } from "react";

const state = vi.hoisted(() => ({
  login: vi.fn().mockResolvedValue({}),
  push: vi.fn(),
  setState: vi.fn(),
}));

vi.mock("react", async () => {
  const actual = await vi.importActual<typeof import("react")>("react");
  return {
    ...actual,
    useState: (initial: unknown) => [initial, state.setState],
  };
});
vi.mock("next/image", () => ({ default: () => null }));
vi.mock("next/link", () => ({ default: ({ children }: { children: ReactNode }) => children }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: state.push }) }));
vi.mock("@/assets/logo-ns.png", () => ({ default: "/logo.png" }));
vi.mock("@/presentation/viewmodels/use-session", () => ({
  useSession: () => ({ login: state.login }),
}));
vi.mock("@/presentation/viewmodels/use-login-form", () => ({
  useLoginForm: () => ({
    form: { register: () => ({}), formState: { errors: {} } },
    onSubmit: vi.fn(),
    isLoading: false,
    errorMessage: null,
    showPassword: false,
    toggleShowPassword: vi.fn(),
    isChangingUser: false,
    setIsChangingUser: vi.fn(),
  }),
}));
vi.mock("@/presentation/viewmodels/use-register-form", () => ({
  useRegisterForm: () => ({
    form: { register: () => ({}), watch: () => "123", formState: { errors: {} } },
    onSubmit: vi.fn(),
    isLoading: false,
    errorMessage: null,
    showPassword: false,
    toggleShowPassword: vi.fn(),
    showConfirmPassword: false,
    toggleShowConfirmPassword: vi.fn(),
  }),
}));

function walk(node: unknown, visitor: (props: Record<string, unknown>) => void): void {
  if (!node) return;
  if (Array.isArray(node)) {
    for (const c of node) walk(c, visitor);
    return;
  }
  if (isValidElement(node)) {
    const props = (node.props ?? {}) as Record<string, unknown>;
    visitor(props);
    if (props.children) walk(props.children, visitor);
  }
}

import { AuthCard } from "./auth-card";
import { SocialOAuthModal } from "./social-oauth-modal";

describe("auth interactive handlers", () => {
  it("AuthCard dispara troca de abas e abertura de OAuth", () => {
    walk(AuthCard({ initialTab: "login" }), (props) => {
      if (typeof props.onClick === "function") (props.onClick as () => void)();
    });
    walk(AuthCard({ initialTab: "signup" }), (props) => {
      if (typeof props.onClick === "function") (props.onClick as () => void)();
    });
    expect(state.setState).toHaveBeenCalled();
  });

  it("SocialOAuthModal dispara autorização e cancelamento", async () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const handlers: Array<() => unknown> = [];
    walk(SocialOAuthModal({ isOpen: true, provider: "google", onClose }), (props) => {
      if (typeof props.onClick === "function") handlers.push(props.onClick as () => unknown);
    });
    for (const h of handlers) {
      const p = h();
      await vi.runAllTimersAsync();
      await p;
    }
    expect(onClose).toHaveBeenCalled();
    vi.useRealTimers();
  });
});
