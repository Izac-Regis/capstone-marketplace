import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";

const state = vi.hoisted(() => ({
  pathname: "/orders",
  session: {
    user: null as { id: string; name: string; avatarUrl?: string | null } | null,
    isAuthenticated: false,
    isLoading: false,
    logout: vi.fn(),
  },
  cartCount: 2,
}));

vi.mock("next/navigation", () => ({
  usePathname: () => state.pathname,
}));

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => createElement("img", { alt: props.alt as string }),
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) =>
    createElement("a", { href, ...rest }, children),
}));

vi.mock("@/assets/logo-ns.png", () => ({ default: "/logo.png" }));

vi.mock("@/presentation/viewmodels/use-session", () => ({
  useSession: () => state.session,
}));

vi.mock("@/presentation/viewmodels/use-cart", () => ({
  useCartCount: () => state.cartCount,
}));

import { AppShell } from "./app-shell";
import { SiteHeader } from "./site-header";
import { PlaceholderPage } from "@/presentation/views/common/placeholder-page";
import { Spinner } from "@/presentation/components/ui/spinner";

describe("layout, common views and ui spinner", () => {
  it("AppShell renderiza apenas main em /login e /, e layout completo nas demais rotas", () => {
    state.pathname = "/login";
    expect(renderToString(createElement(AppShell, null, "Auth"))).not.toContain("NordeShopping. Todos os direitos");

    state.pathname = "/";
    expect(renderToString(createElement(AppShell, null, "Home"))).not.toContain("NordeShopping. Todos os direitos");

    state.pathname = "/orders";
    const full = renderToString(createElement(AppShell, null, "Pedidos"));
    expect(full).toContain("NordeShopping. Todos os direitos");
    expect(full).toContain("Pedidos");
  });

  it("SiteHeader renderiza estados de loading, deslogado e autenticado", () => {
    state.session = { user: null, isAuthenticated: false, isLoading: true, logout: vi.fn() };
    expect(renderToString(createElement(SiteHeader))).toContain("Carregando");

    state.session = { user: null, isAuthenticated: false, isLoading: false, logout: vi.fn() };
    const guest = renderToString(createElement(SiteHeader));
    expect(guest).toContain("Entrar");
    expect(guest).toContain("Criar conta");

    state.session = {
      user: { id: "u1", name: "Maria Silva", avatarUrl: null },
      isAuthenticated: true,
      isLoading: false,
      logout: vi.fn(),
    };
    const logged = renderToString(createElement(SiteHeader));
    expect(logged).toContain("Maria");
    expect(logged).toContain("Sair");
  });

  it("PlaceholderPage e Spinner renderizam corretamente", () => {
    const html = renderToString(
      createElement(PlaceholderPage, {
        title: "Em breve",
        description: "Desc",
        route: "/x",
        checklist: ["Item 1"],
      }),
    );
    expect(html).toContain("Em breve");
    expect(html).toContain("Item 1");
    expect(renderToString(createElement(Spinner, { className: "text-red-500" }))).toContain("svg");
  });
});
