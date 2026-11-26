"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/presentation/components/ui/button";
import { Card, CardContent } from "@/presentation/components/ui/card";
import { getErrorMessage } from "@/presentation/lib/error-message";
import { formatCurrencyBRL } from "@/presentation/lib/format";
import { formatOrderStatus, formatPaymentStatus } from "@/presentation/lib/order-labels";
import { useBuyerOrders } from "@/presentation/viewmodels/use-orders";

export function OrdersView() {
  const [page, setPage] = useState(0);
  const size = 20;
  const {
    user,
    isAuthenticated,
    isSessionLoading,
    orders,
    pageData,
    isLoading,
    isError,
    error,
    refetch,
  } = useBuyerOrders(page, size);
  const totalPages = pageData?.totalPages ?? 0;
  const totalElements = pageData?.totalElements ?? 0;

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
          <p className="text-sm text-slate-600">Faça login para acompanhar seus pedidos.</p>
          <Link href="/login" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            Ir para login
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
            Histórico de compras
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">Meus pedidos</h1>
        </div>
        <Button variant="secondary" size="sm" onClick={() => void refetch()}>
          Atualizar
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
      ) : null}

      {!isLoading && isError ? (
        <Card>
          <CardContent className="space-y-3 p-6 text-center">
            <p className="text-sm text-red-700">
              {error ? getErrorMessage(error) : "Erro ao carregar seus pedidos."}
            </p>
            <Button variant="secondary" size="sm" onClick={() => void refetch()}>
              Tentar novamente
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {!isLoading && !isError && orders.length === 0 ? (
        <Card>
          <CardContent className="space-y-2 p-8 text-center">
            <h2 className="text-sm font-semibold text-slate-900">Você ainda não tem pedidos</h2>
            <p className="text-xs text-slate-500">
              Finalize uma compra no carrinho para visualizar seus pedidos aqui.
            </p>
            <Link href="/" className="text-sm font-medium text-brand-600 hover:text-brand-700">
              Explorar produtos
            </Link>
          </CardContent>
        </Card>
      ) : null}

      {!isLoading && !isError && orders.length > 0 ? (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardContent className="space-y-3 p-5">
                <div className="flex flex-col gap-2 border-b border-slate-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Pedido #{order.id}</p>
                    <p className="text-xs text-slate-500">
                      {new Date(order.createdAt).toLocaleString("pt-BR")}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-800">
                      Pedido: {formatOrderStatus(order.requestStatus)}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 ${
                        order.paymentStatus === "APPROVED"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      Pagamento: {formatPaymentStatus(order.paymentStatus)}
                    </span>
                  </div>
                </div>

                <div className="space-y-1 text-sm">
                  {order.itens.map((item) => (
                    <div
                      key={`${order.id}-${item.productId}`}
                      className="flex items-center justify-between gap-3 text-slate-700"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {item.productImageUrlSnapshot ? (
                          <Image
                            src={item.productImageUrlSnapshot}
                            alt={item.productNameSnapshot}
                            width={40}
                            height={40}
                            className="h-10 w-10 shrink-0 rounded-md border border-slate-200 object-cover"
                          />
                        ) : null}
                        <div className="min-w-0">
                          <p className="truncate">
                            {item.quantity}x {item.productNameSnapshot}
                          </p>
                          {item.productCategorySnapshot ? (
                            <p className="text-xs text-slate-500">{item.productCategorySnapshot}</p>
                          ) : null}
                        </div>
                      </div>
                      <span className="font-medium">{formatCurrencyBRL(item.subtotal)}</span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-base font-bold text-slate-900">
                    Total: {formatCurrencyBRL(order.totalPrice)}
                  </span>
                  <Link
                    href={`/orders/${order.id}`}
                    className="text-sm font-medium text-brand-600 hover:text-brand-700"
                  >
                    Ver detalhes
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : null}

      {!isLoading && !isError && totalPages > 1 ? (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 0}
            onClick={() => setPage((current) => current - 1)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40"
          >
            Anterior
          </button>
          <span className="text-xs text-slate-600">
            Página {page + 1} de {totalPages} ({totalElements} pedidos)
          </span>
          <button
            type="button"
            disabled={page + 1 >= totalPages}
            onClick={() => setPage((current) => current + 1)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40"
          >
            Próxima
          </button>
        </div>
      ) : null}
    </div>
  );
}
