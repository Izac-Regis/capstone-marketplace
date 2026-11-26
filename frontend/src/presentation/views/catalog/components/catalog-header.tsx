"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import logo from "@/assets/logo-ns.png";
import { UserAvatar } from "@/presentation/components/ui/user-avatar";
import { useCartCount } from "@/presentation/viewmodels/use-cart";
import { useSession } from "@/presentation/viewmodels/use-session";

interface CatalogHeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
  onOpenFilter: () => void;
  cartCount?: number;
}

export function CatalogHeader({
  search,
  onSearchChange,
  onOpenFilter,
  cartCount,
}: CatalogHeaderProps) {
  const [localSearch, setLocalSearch] = useState(search);
  const cartCountFromQuery = useCartCount();
  const { user, isAuthenticated } = useSession();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchChange(localSearch);
  };

  const handleClear = () => {
    setLocalSearch("");
    onSearchChange("");
  };

  const displayedCartCount = cartCount ?? cartCountFromQuery;

  return (
    <header className="w-full bg-[#FCD228] px-3 py-2.5 sm:px-4 sm:py-3 shadow-sm">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Linha Principal da Barra de Navegação */}
        <div className="flex items-center justify-between gap-3 sm:gap-6">
          {/* Logo NS (Sem hambúrguer para garantir alinhamento perfeito) */}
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

          {/* Centro (Desktop): Barra de busca entre o logo e as ações */}
          <form onSubmit={handleSubmit} className="hidden sm:block relative mx-2 max-w-2xl flex-1">
            <div className="relative flex items-center">
              <input
                type="text"
                value={localSearch}
                onChange={(e) => {
                  setLocalSearch(e.target.value);
                  onSearchChange(e.target.value);
                }}
                placeholder="Buscar produtos, marcas e muito mais..."
                className="w-full rounded-full bg-white py-2.5 pl-4 pr-10 text-sm text-slate-800 placeholder-slate-400 shadow-inner outline-none transition focus:ring-2 focus:ring-blue-500"
              />
              {localSearch ? (
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label="Limpar busca"
                  className="absolute right-3 flex size-5 items-center justify-center rounded-full bg-slate-200 text-xs text-slate-600 hover:bg-slate-300"
                >
                  ✕
                </button>
              ) : (
                <span className="pointer-events-none absolute right-3 text-slate-400">
                  <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </span>
              )}
            </div>
          </form>

          {/* Direita: Ações (Filtros no desktop, Carrinho e Perfil sempre visíveis) */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={onOpenFilter}
              className="hidden lg:flex items-center gap-1.5 text-sm font-semibold text-slate-900 transition hover:text-blue-700"
            >
              <span>Filtros</span>
            </button>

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
                {displayedCartCount}
              </span>
            </Link>

            {/* Perfil / Login do Usuário */}
            {isAuthenticated && user ? (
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
            ) : (
              <Link
                href="/login"
                className="flex shrink-0 items-center rounded-full bg-slate-900 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white transition hover:bg-slate-700"
              >
                Entrar
              </Link>
            )}
          </div>
        </div>

        {/* Linha 2 (Mobile < sm): Campo de busca espaçoso em linha própria */}
        <form onSubmit={handleSubmit} className="mt-2.5 sm:hidden w-full">
          <div className="relative flex items-center">
            <input
              type="text"
              value={localSearch}
              onChange={(e) => {
                setLocalSearch(e.target.value);
                onSearchChange(e.target.value);
              }}
              placeholder="Buscar produtos, marcas e mais..."
              className="w-full rounded-full bg-white py-2 pl-3.5 pr-9 text-xs text-slate-800 placeholder-slate-400 shadow-inner outline-none transition focus:ring-2 focus:ring-blue-500"
            />
            {localSearch ? (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Limpar busca"
                className="absolute right-2.5 flex size-4 items-center justify-center rounded-full bg-slate-200 text-[10px] text-slate-600 hover:bg-slate-300"
              >
                ✕
              </button>
            ) : (
              <span className="pointer-events-none absolute right-2.5 text-slate-400">
                <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </span>
            )}
          </div>
        </form>
      </div>
    </header>
  );
}
