import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => createElement("img", { alt: props.alt as string }),
}));
vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) =>
    createElement("a", { href }, children),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock("@/assets/logo-ns.png", () => ({ default: "/logo.png" }));

const state = vi.hoisted(() => ({
  errorMessage: null as string | null,
  showPassword: false,
  isLoading: false,
}));

vi.mock("@/presentation/viewmodels/use-session", () => ({
  useSession: () => ({ login: vi.fn().mockResolvedValue({}) }),
}));

vi.mock("@/presentation/viewmodels/use-login-form", () => ({
  useLoginForm: () => ({
    form: {
      register: () => ({}),
      formState: { errors: {} },
    },
    onSubmit: vi.fn(),
    isLoading: state.isLoading,
    errorMessage: state.errorMessage,
    showPassword: state.showPassword,
    toggleShowPassword: vi.fn(),
    isChangingUser: true,
    setIsChangingUser: vi.fn(),
  }),
}));

vi.mock("@/presentation/viewmodels/use-register-form", () => ({
  useRegisterForm: () => ({
    form: {
      register: () => ({}),
      watch: () => "Senha@123",
      formState: { errors: {} },
    },
    onSubmit: vi.fn(),
    isLoading: state.isLoading,
    errorMessage: state.errorMessage,
    showPassword: state.showPassword,
    toggleShowPassword: vi.fn(),
    showConfirmPassword: state.showPassword,
    toggleShowConfirmPassword: vi.fn(),
  }),
}));

import { AuthCard } from "./auth-card";
import { SocialOAuthModal } from "./social-oauth-modal";

describe("auth views", () => {
  it("AuthCard renderiza aba login e aba signup com e sem erro", () => {
    state.errorMessage = "Credenciais inválidas";
    state.showPassword = true;
    state.isLoading = true;
    const loginHtml = renderToString(createElement(AuthCard, { initialTab: "login" }));
    expect(loginHtml).toContain("Credenciais inválidas");

    const signupHtml = renderToString(createElement(AuthCard, { initialTab: "signup" }));
    expect(signupHtml).toContain("Credenciais inválidas");

    state.errorMessage = null;
    state.showPassword = false;
    state.isLoading = false;
    expect(renderToString(createElement(AuthCard))).toContain("Informe suas credenciais");
  });

  it("SocialOAuthModal renderiza fechado e aberto para os provedores", () => {
    expect(
      renderToString(createElement(SocialOAuthModal, { isOpen: false, provider: null, onClose: vi.fn() })),
    ).toBe("");
    expect(
      renderToString(createElement(SocialOAuthModal, { isOpen: true, provider: "google", onClose: vi.fn() })),
    ).toContain("Google");
    expect(
      renderToString(createElement(SocialOAuthModal, { isOpen: true, provider: "twitter", onClose: vi.fn() })),
    ).toContain("Twitter");
    expect(
      renderToString(createElement(SocialOAuthModal, { isOpen: true, provider: "facebook", onClose: vi.fn() })),
    ).toContain("Facebook");
  });
});
