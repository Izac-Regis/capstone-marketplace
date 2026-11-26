"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/presentation/components/ui/button";
import { Card, CardContent } from "@/presentation/components/ui/card";
import { getErrorMessage } from "@/presentation/lib/error-message";
import { useSellerProducts } from "@/presentation/viewmodels/use-seller-products";
import { SellerProductItem } from "./components/seller-product-item";

export function SellerProductsView() {
  const {
    user,
    isSessionLoading,
    isSeller,
    products,
    isLoading,
    isError,
    error,
    refetch,
    inactivate,
    inactivatingId,
    inactivateError,
    resetInactivateError,
  } = useSellerProducts();
  const [notice, setNotice] = useState<string | null>(null);

  const handleInactivate = async (productId: string) => {
    resetInactivateError();
    setNotice(null);
    const confirmed = window.confirm(
      "Deseja inativar este produto? Ele deixará de aparecer nas buscas e não poderá ser comprado. O histórico de pedidos anteriores será preservado.",
    );
    if (!confirmed) return;

    try {
      await inactivate(productId);
      setNotice("Produto inativado com sucesso.");
    } catch {
      // erro exposto via inactivateError
    }
  };

  if (isSessionLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-sm text-slate-500">Carregando sessão…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <Card>
        <CardContent className="space-y-3 p-6 text-center">
          <h1 className="text-lg font-semibold text-slate-900">Acesso restrito</h1>
          <p className="text-sm text-slate-600">
            Faça login com uma conta de vendedor para gerenciar seus produtos.
          </p>
          <Link
            href="/login"
            className="text-brand-600 hover:text-brand-700 text-sm font-medium"
          >
            Ir para login
          </Link>
        </CardContent>
      </Card>
    );
  }

  if (!isSeller) {
    return (
      <Card>
        <CardContent className="space-y-3 p-6 text-center">
          <h1 className="text-lg font-semibold text-slate-900">
            Área exclusiva para vendedores
          </h1>
          <p className="text-sm text-slate-600">
            Sua conta não possui o papel de vendedor (SELLER) necessário para
            acessar este painel.
          </p>
          <Link href="/account" className="text-brand-600 hover:text-brand-700 text-sm font-medium">
            Voltar para minha conta
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-brand-600 text-xs font-semibold uppercase tracking-wide">
            Painel do vendedor
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">
            Meus produtos
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Gerencie seus produtos. Ao inativar, o produto sai das buscas e não
            pode ser comprado, mas o histórico de pedidos anteriores é preservado.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/seller/orders"
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Pedidos recebidos
          </Link>
          <Button variant="secondary" size="sm" onClick={() => void refetch()}>
            Atualizar lista
          </Button>
        </div>
      </div>

      {notice ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          {notice}
        </div>
      ) : null}

      {inactivateError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {getErrorMessage(inactivateError)}
        </div>
      ) : null}

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
      ) : null}

      {!isLoading && isError ? (
        <Card>
          <CardContent className="space-y-3 p-6 text-center">
            <p className="text-sm text-red-700">
              {error ? getErrorMessage(error) : "Erro ao carregar seus produtos."}
            </p>
            <Button variant="secondary" size="sm" onClick={() => void refetch()}>
              Tentar novamente
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {!isLoading && !isError && products.length === 0 ? (
        <Card>
          <CardContent className="space-y-2 p-8 text-center">
            <h2 className="text-sm font-semibold text-slate-900">
              Nenhum produto encontrado
            </h2>
            <p className="text-xs text-slate-500">
              Você ainda não possui produtos ativos listados ou eles estão sem
              estoque. Produtos inativados não aparecem na busca pública.
            </p>
          </CardContent>
        </Card>
      ) : null}

      {!isLoading && !isError && products.length > 0 ? (
        <div className="space-y-3">
          {products.map((product) => (
            <SellerProductItem
              key={product.id}
              product={product}
              onInactivate={(id) => void handleInactivate(id)}
              isInactivating={inactivatingId === product.id}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
