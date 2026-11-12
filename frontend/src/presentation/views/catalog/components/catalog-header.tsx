"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useSession } from "@/presentation/viewmodels/use-session";

interface CatalogHeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
  onOpenFilter: () => void;
  cartCount?: number;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0 || !parts[0]) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase();
}

export function CatalogHeader({
  search,
  onSearchChange,
  onOpenFilter,
  cartCount = 8,
}: CatalogHeaderProps) {
  const [localSearch, setLocalSearch] = useState(search);
  const { user, isAuthenticated } = useSession();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchChange(localSearch);
  };

  const handleClear = () => {
    setLocalSearch("");
    onSearchChange("");
  };

  return (
    <header className="bg-[#FCD228] px-4 py-3 shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 sm:gap-6">
        {/* Menu Hambúrguer com Dot Rosa */}
        <button
          type="button"
          aria-label="Menu"
          className="relative flex flex-col justify-center gap-1.5 p-2 text-slate-900 transition-opacity hover:opacity-80"
        >
          <span className="h-0.5 w-6 rounded-full bg-slate-900" />
          <span className="h-0.5 w-4 rounded-full bg-slate-900" />
          <span className="h-0.5 w-5 rounded-full bg-slate-900" />
          <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-[#FF4081] ring-2 ring-[#FCD228]" />
        </button>

        {/* Logo NS Norde Shopping */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <Image
            src="/images/logo-ns.png"
            alt="NS Norde Shopping"
            width={130}
            height={36}
            className="h-8 w-auto object-contain"
            priority
          />
        </Link>

        {/* Barra de Busca arredondada */}
        <form onSubmit={handleSubmit} className="relative flex-1 max-w-2xl mx-2">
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

        {/* Ações da Direita */}
        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={onOpenFilter}
            className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 transition hover:text-blue-700"
          >
            <span>Filter</span>
          </button>

          <Link
            href="/cart"
            className="flex items-center gap-1 text-sm font-semibold text-slate-900 transition hover:text-blue-700"
          >
            <span>My Cart</span>
            <span className="flex size-5 items-center justify-center rounded-full bg-[#FF4081] text-[11px] font-bold text-white shadow">
              {cartCount}
            </span>
          </Link>

          {/* Avatar do usuário autenticado */}
          {isAuthenticated && user ? (
            <Link
              href="/account"
              className="flex items-center gap-2 rounded-full px-2 py-1 text-sm font-semibold text-slate-900 transition hover:bg-yellow-300"
              title="Minha conta"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white shadow-sm">
                {getInitials(user.name)}
              </span>
              <span>{user.name.split(" ")[0]}</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-slate-900 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Entrar
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
