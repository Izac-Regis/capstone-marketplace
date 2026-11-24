"use client";

import Link from "next/link";
import { useState } from "react";
import type { CartItem } from "@/domain/entities/cart";
import { Button } from "@/presentation/components/ui/button";
import { Card, CardContent } from "@/presentation/components/ui/card";
import { getErrorMessage } from "@/presentation/lib/error-message";
import { formatCurrencyBRL } from "@/presentation/lib/format";
import { useCart } from "@/presentation/viewmodels/use-cart";

export function CartView() {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const {
    user,
    isAuthenticated,
    isSessionLoading,
    items,
    totalPrice,
    isLoading,
    isError,
    error,
    refetch,
    updateQuantity,
    updatingId,
    isUpdating,
    updateError,
    removeItem,
    removingId,
    isRemoving,
    removeError,
    checkout,
    isCheckingOut,
    checkoutResult,
    checkoutError,
  } = useCart();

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
          <p className="text-sm text-slate-600">Faça login para visualizar seu carrinho.</p>
          <Link href="/login" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            Ir para login
          </Link>
        </CardContent>
      </Card>
    );
  }

  const groupedItems = items.reduce<Record<string, CartItem[]>>((groups, item) => {
    const sellerItems = groups[item.sellerId] ?? [];
    sellerItems.push(item);
    groups[item.sellerId] = sellerItems;
    return groups;
  }, {});

  const quantityFor = (item: CartItem) => quantities[item.productId] ?? item.quantity;
  const actionError = updateError ?? removeError ?? checkoutError;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">Minha compra</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">Carrinho de compras</h1>
          <p className="mt-1 text-sm text-slate-600">
            Produtos de diferentes vendedores podem ser comprados juntos.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => void refetch()}>
          Atualizar
        </Button>
      </div>

      {actionError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {getErrorMessage(actionError)}
        </div>
      ) : null}

      {checkoutResult ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          Pedido confirmado.{" "}
          <Link href="/orders" className="font-semibold underline">
            Ver meus pedidos
          </Link>
        </div>
      ) : null}

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-24 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
      ) : null}

      {!isLoading && isError ? (
        <Card>
          <CardContent className="space-y-3 p-6 text-center">
            <p className="text-sm text-red-700">
              {error ? getErrorMessage(error) : "Erro ao carregar o carrinho."}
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
            <h2 className="text-sm font-semibold text-slate-900">Seu carrinho está vazio</h2>
            <p className="text-xs text-slate-500">Adicione produtos para começar uma compra.</p>
            <Link href="/" className="text-sm font-medium text-brand-600 hover:text-brand-700">
              Explorar produtos
            </Link>
          </CardContent>
        </Card>
      ) : null}

      {!isLoading && !isError && items.length > 0
        ? Object.entries(groupedItems).map(([sellerId, sellerItems]) => (
            <section key={sellerId} className="space-y-3">
              <h2 className="text-sm font-semibold text-slate-800">Vendedor: {sellerId}</h2>
              {sellerItems.map((item) => (
                <Card key={item.productId} data-testid="cart-item">
                  <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/products/${item.productId}`}
                        className="truncate text-sm font-semibold text-slate-900 hover:text-blue-700"
                      >
                        {item.nameProduct}
                      </Link>
                      <p className="mt-1 text-xs text-slate-600">
                        {formatCurrencyBRL(item.unitPrice)} cada · {formatCurrencyBRL(item.subtotal)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="text-xs text-slate-700" htmlFor={`qty-${item.productId}`}>
                        Quantidade
                        <input
                          id={`qty-${item.productId}`}
                          type="number"
                          min={1}
                          value={quantityFor(item)}
                          onChange={(event) => {
                            const next = Number(event.target.value);
                            setQuantities((current) => ({
                              ...current,
                              [item.productId]: Number.isFinite(next) ? Math.max(1, next) : 1,
                            }));
                          }}
                          className="ml-2 h-9 w-16 rounded-lg border border-slate-300 px-2 text-sm"
                        />
                      </label>
                      <Button
                        variant="secondary"
                        size="sm"
                        isLoading={isUpdating && updatingId === item.productId}
                        onClick={() =>
                          void updateQuantity({
                            productId: item.productId,
                            quantity: quantityFor(item),
                          })
                        }
                      >
                        Alterar
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        isLoading={isRemoving && removingId === item.productId}
                        aria-label={`Remover ${item.nameProduct} do carrinho`}
                        onClick={() => void removeItem(item.productId)}
                      >
                        Remover
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </section>
          ))
        : null}

      {!isLoading && !isError && items.length > 0 ? (
        <Card>
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs text-slate-500">Total do carrinho</p>
              <p className="text-xl font-semibold text-slate-900">{formatCurrencyBRL(totalPrice)}</p>
            </div>
            <Link
              href="/checkout"
              className="inline-flex h-11 items-center justify-center rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              Finalizar compra
            </Link>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
