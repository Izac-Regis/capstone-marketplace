"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/presentation/components/ui/button";
import { Card, CardContent } from "@/presentation/components/ui/card";
import { getErrorMessage } from "@/presentation/lib/error-message";
import { formatCurrencyBRL } from "@/presentation/lib/format";
import { useFavorites } from "@/presentation/viewmodels/use-favorites";

const PAGE_SIZE = 20;

export function FavoritesView() {
  const [page, setPage] = useState(0);
  const {
    user,
    isAuthenticated,
    isSessionLoading,
    favoritesPage,
    items,
    isLoading,
    isError,
    error,
    refetch,
    removeFavorite,
    removingId,
    isRemoving,
    removeError,
  } = useFavorites(page, PAGE_SIZE);

  if (isSessionLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-sm text-slate-500">Carregando sessão…</p>
      </div>
    );
  }

  if (!user || !isAuthenticated) {
    return (
      <Card>
        <CardContent className="space-y-3 p-6 text-center">
          <h1 className="text-lg font-semibold text-slate-900">Acesso restrito</h1>
          <p className="text-sm text-slate-600">
            Faça login para ver seus produtos favoritos.
          </p>
          <Link href="/login" className="text-brand-600 hover:text-brand-700 text-sm font-medium">
            Ir para login
          </Link>
        </CardContent>
      </Card>
    );
  }

  const totalPages = favoritesPage?.totalPages ?? 0;
  const totalElements = favoritesPage?.totalElements ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-brand-600 text-xs font-semibold uppercase tracking-wide">Minha conta</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">Produtos favoritos</h1>
          <p className="mt-1 text-sm text-slate-600">
            Lista dos seus produtos favoritos. Apenas você tem acesso a esta lista.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => void refetch()}>
          Atualizar
        </Button>
      </div>

      {removeError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {getErrorMessage(removeError)}
        </div>
      ) : null}

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl border border-slate-200 bg-slate-100" />
          ))}
        </div>
      ) : null}

      {!isLoading && isError ? (
        <Card>
          <CardContent className="space-y-3 p-6 text-center">
            <p className="text-sm text-red-700">
              {error ? getErrorMessage(error) : "Erro ao carregar favoritos."}
            </p>
            <Button variant="secondary" size="sm" onClick={() => void refetch()}>
              Tentar novamente
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {!isLoading && !isError && items.length === 0 ? (
        <Card>
          <CardContent className="space-y-2 p-8 text-center">
            <h2 className="text-sm font-semibold text-slate-900">Nenhum favorito ainda</h2>
            <p className="text-xs text-slate-500">
              Você ainda não adicionou produtos aos favoritos.
            </p>
            <Link href="/" className="text-brand-600 hover:text-brand-700 text-sm font-medium">
              Explorar produtos
            </Link>
          </CardContent>
        </Card>
      ) : null}

      {!isLoading && !isError && items.length > 0 ? (
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.productId} data-testid="favorite-item">
              <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/products/${item.productId}`}
                      className="truncate text-sm font-semibold text-slate-900 hover:text-blue-700"
                    >
                      {item.name}
                    </Link>
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        item.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {item.isActive ? "Ativo" : "Inativo"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Preço: {formatCurrencyBRL(Number(item.price))}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => void removeFavorite(item.productId)}
                    isLoading={isRemoving && removingId === item.productId}
                    aria-label={`Remover ${item.name} dos favoritos`}
                  >
                    Remover
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : null}

      {totalPages > 1 ? (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 0}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40"
          >
            Anterior
          </button>
          <span className="text-xs text-slate-600">
            Página {page + 1} de {totalPages} ({totalElements} itens)
          </span>
          <button
            type="button"
            disabled={page + 1 >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40"
          >
            Próxima
          </button>
        </div>
      ) : null}
    </div>
  );
}
