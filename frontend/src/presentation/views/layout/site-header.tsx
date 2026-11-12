"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/presentation/components/ui/button";
import { useUiStore } from "@/presentation/stores/ui-store";
import { useSession } from "@/presentation/viewmodels/use-session";

const navigation = [
  { href: "/", label: "Catálogo" },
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
    <header className="bg-[#FCD228] shadow-sm">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 shrink-0" onClick={closeMenu}>
          <Image
            src="/images/logo-ns.png"
            alt="NS Norde Shopping"
            width={130}
            height={36}
            className="h-8 w-auto object-contain"
            priority
          />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navegação principal">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-slate-800 hover:bg-yellow-300 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {isLoading ? (
            <span className="text-slate-700 text-sm opacity-70">Carregando…</span>
          ) : isAuthenticated && user ? (
            <>
              <Link
                href="/account"
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-slate-900 hover:bg-yellow-300 transition-colors"
              >
                <span className="flex size-7 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                  {user.name
                    .trim()
                    .split(/\s+/)
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((p) => p[0])
                    .join("")
                    .toUpperCase()}
                </span>
                <span>{user.name.split(" ")[0]}</span>
              </Link>
              <Button variant="secondary" size="sm" onClick={() => void logout()}>
                Sair
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-slate-800 hover:bg-yellow-300 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
              >
                Entrar
              </Link>
              <Link
                href="/register"
                className="bg-slate-900 hover:bg-slate-700 rounded-lg px-3 py-2 text-sm font-medium text-white transition-colors"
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
          className="border-t border-yellow-500/30 space-y-1 px-4 py-3 md:hidden"
          aria-label="Navegação principal (mobile)"
        >
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeMenu}
              className="text-slate-800 hover:bg-yellow-300 block rounded-lg px-3 py-2 text-sm font-medium transition-colors"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={isAuthenticated ? "/account" : "/login"}
            onClick={closeMenu}
            className="text-slate-800 hover:bg-yellow-300 block rounded-lg px-3 py-2 text-sm font-medium transition-colors"
          >
            {isAuthenticated ? "Minha conta" : "Entrar"}
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
