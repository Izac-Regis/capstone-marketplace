"use client";

import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/logo-ns.png";
import { Button } from "@/presentation/components/ui/button";
import { UserAvatar } from "@/presentation/components/ui/user-avatar";
import { useSession } from "@/presentation/viewmodels/use-session";
import { useCartCount } from "@/presentation/viewmodels/use-cart";

const navigation = [
  { href: "/", label: "Catálogo" },
  { href: "/favorites", label: "Favoritos" },
  { href: "/orders", label: "Pedidos" },
  { href: "/cart", label: "Carrinho" },
] as const;

export function SiteHeader() {
  const { user, isAuthenticated, isLoading, logout } = useSession();
  const cartCount = useCartCount();

  return (
    <header className="w-full bg-[#FCD228] px-3 py-2.5 sm:px-4 sm:py-3 shadow-sm">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 sm:gap-6 sm:px-6 lg:px-8">
        {/* Esquerda: Logo NS (Sem hambúrguer) */}
        <Link href="/" className="flex shrink-0 items-center">
          <Image
            src={logo}
            alt="NS Norde Shopping"
            width={1284}
            height={1225}
            className="h-7 w-auto object-contain sm:h-8"
            priority
          />
        </Link>

        {/* Centro: Navegação Principal Desktop */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Navegação principal">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-900 transition-colors hover:bg-yellow-300"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Direita: Carrinho e Perfil (Sempre visíveis, nunca cortados) */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          {/* Carrinho de Compras */}
          <Link
            href="/cart"
            className="flex shrink-0 items-center gap-1.5 rounded-lg p-1.5 text-sm font-semibold text-slate-900 transition hover:bg-yellow-300"
            title="Meu carrinho"
          >
            <svg className="size-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            <span className="hidden md:inline">Meu carrinho</span>
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#FF4081] text-[11px] font-bold text-white shadow">
              {cartCount}
            </span>
          </Link>

          {/* Perfil do Usuário */}
          {isLoading ? (
            <span className="text-slate-700 text-xs sm:text-sm opacity-70 shrink-0">Carregando…</span>
          ) : isAuthenticated && user ? (
            <div className="flex shrink-0 items-center gap-2">
              <Link
                href="/account"
                className="flex shrink-0 items-center gap-2 rounded-full p-0.5 text-sm font-semibold text-slate-900 transition hover:bg-yellow-300 sm:px-2 sm:py-1"
                title="Minha conta"
              >
                <UserAvatar
                  name={user.name}
                  avatarUrl={user.avatarUrl}
                  className="size-8 shrink-0 shadow-xs ring-2 ring-white/50"
                  size={32}
                />
                <span className="hidden md:inline font-medium text-slate-900">
                  {user.name.trim().split(/\s+/)[0]}
                </span>
              </Link>
              <Button
                variant="secondary"
                size="sm"
                className="hidden md:inline-flex"
                onClick={() => void logout()}
              >
                Sair
              </Button>
            </div>
          ) : (
            <div className="flex shrink-0 items-center gap-2">
              <Link
                href="/login"
                className="flex shrink-0 items-center rounded-full bg-slate-900 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white transition hover:bg-slate-700"
              >
                Entrar
              </Link>
              <Link
                href="/register"
                className="hidden sm:inline-flex items-center rounded-full border border-slate-900/20 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-slate-900 transition hover:bg-yellow-300"
              >
                Criar conta
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Navegação Mobile limpa em linha única */}
      <nav
        aria-label="Navegação rápida mobile"
        className="mt-2 flex items-center justify-around border-t border-yellow-400/50 pt-2 text-xs font-semibold text-slate-800 md:hidden"
      >
        {navigation.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded px-2.5 py-1 transition-colors hover:bg-yellow-300"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
