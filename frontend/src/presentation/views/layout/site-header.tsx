"use client";

import Link from "next/link";
import { Button } from "@/presentation/components/ui/button";
import { cn } from "@/presentation/lib/cn";
import { useUiStore } from "@/presentation/stores/ui-store";
import { useSession } from "@/presentation/viewmodels/use-session";

const navigation = [
  { href: "/products", label: "Catálogo" },
  { href: "/favorites", label: "Favoritos" },
  { href: "/orders", label: "Pedidos" },
  { href: "/cart", label: "Carrinho" },
] as const;

export function SiteHeader() {
  const { user, isAuthenticated, isLoading, logout } = useSession();
  const isMenuOpen = useUiStore((state) => state.isMobileMenuOpen);
  const toggleMenu = useUiStore((state) => state.toggleMobileMenu);
  const closeMenu = useUiStore((state) => state.closeMobileMenu);

  return (
    <header className="border-slate-200 border-b bg-white">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2" onClick={closeMenu}>
          <span className="bg-brand-600 flex size-8 items-center justify-center rounded-lg text-sm font-bold text-white">
            C
          </span>
          <span className="text-slate-900 hidden text-base font-semibold sm:inline">
            Capstone Marketplace
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navegação principal">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-lg px-3 py-2 text-sm font-medium"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {isLoading ? (
            <span className="text-slate-400 text-sm">Carregando…</span>
          ) : isAuthenticated ? (
            <>
              <Link
                href="/account"
                className="text-slate-700 hover:bg-slate-100 rounded-lg px-3 py-2 text-sm font-medium"
              >
                {user?.name ?? "Minha conta"}
              </Link>
              <Button variant="secondary" size="sm" onClick={() => void logout()}>
                Sair
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="border-slate-300 text-slate-700 hover:bg-slate-100 rounded-lg border bg-white px-3 py-2 text-sm font-medium"
              >
                Entrar
              </Link>
              <Link
                href="/register"
                className="bg-brand-600 hover:bg-brand-700 rounded-lg px-3 py-2 text-sm font-medium text-white"
              >
                Criar conta
              </Link>
            </>
          )}
        </div>

        <Button
          variant="ghost"
          size="sm"
          className="md:hidden"
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          onClick={toggleMenu}
        >
          Menu
        </Button>
      </div>

      {isMenuOpen ? (
        <nav
          id="mobile-navigation"
          className="border-slate-200 space-y-1 border-t px-4 py-3 md:hidden"
          aria-label="Navegação principal (mobile)"
        >
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeMenu}
              className={cn(
                "text-slate-600 hover:bg-slate-100 hover:text-slate-900 block rounded-lg px-3 py-2 text-sm font-medium",
              )}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={isAuthenticated ? "/account" : "/login"}
            onClick={closeMenu}
            className="text-slate-600 hover:bg-slate-100 block rounded-lg px-3 py-2 text-sm font-medium"
          >
            {isAuthenticated ? "Minha conta" : "Entrar"}
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
