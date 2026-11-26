"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/presentation/components/ui/button";
import { Card, CardContent } from "@/presentation/components/ui/card";
import { getErrorMessage } from "@/presentation/lib/error-message";
import { formatCurrencyBRL } from "@/presentation/lib/format";
import { useSellerOrders } from "@/presentation/viewmodels/use-orders";

export function SellerOrdersView() {
  const [page, setPage] = useState(0);
  const {
    user,
    isAuthenticated,
    isSeller,
    isSessionLoading,
    orders,
    pageData,
    isLoading,
    isError,
    error,
    refetch,
  } = useSellerOrders(page, 20);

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
            Faça login com uma conta de vendedor para visualizar os pedidos recebidos.
          </p>
          <Link href="/login" className="text-sm font-medium text-brand-600 hover:text-brand-700">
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
            Sua conta não possui o papel de vendedor (SELLER) necessário para acessar os pedidos
            recebidos.
          </p>
          <Link href="/account" className="text-sm font-medium text-brand-600 hover:text-brand-700">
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
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
            Painel do vendedor
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">Pedidos recebidos</h1>
          <p className="mt-1 text-sm text-slate-600">
            Acompanhe os pedidos que incluem seus produtos. Apenas os itens sob sua
            responsabilidade são exibidos.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/seller/products"
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Meus produtos
          </Link>
          <Button variant="secondary" size="sm" onClick={() => void refetch()}>
            Atualizar lista
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
      ) : null}

      {!isLoading && isError ? (
        <Card>
          <CardContent className="space-y-3 p-6 text-center">
            <p className="text-sm text-red-700">
              {error ? getErrorMessage(error) : "Erro ao carregar pedidos recebidos."}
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
            <h2 className="text-sm font-semibold text-slate-900">
              Você ainda não recebeu pedidos
            </h2>
            <p className="text-xs text-slate-500">
              Quando compradores finalizarem compras com seus produtos, os itens aparecerão aqui.
            </p>
            <Link
              href="/seller/products"
              className="text-sm font-medium text-brand-600 hover:text-brand-700"
            >
              Gerenciar meus produtos
            </Link>
          </CardContent>
        </Card>
      ) : null}

      {!isLoading && !isError && orders.length > 0 ? (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order.requestId}>
              <CardContent className="space-y-4 p-5">
                <div className="flex flex-col gap-2 border-b border-slate-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <Link
                      href={`/seller/orders/${encodeURIComponent(order.requestId)}`}
                      className="text-sm font-semibold text-brand-600 hover:text-brand-700 hover:underline"
                    >
                      Pedido #{order.requestId}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {new Date(order.requestDate).toLocaleString("pt-BR")}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-800">
                      Pedido: {order.requestStatus}
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-800">
                      Pagamento: {order.paymentStatus}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Itens vendidos
                  </p>
                  <div className="divide-y divide-slate-100 rounded-lg border border-slate-100 bg-slate-50/60">
                    {order.sellerItems.map((item) => (
                      <div
                        key={`${order.requestId}-${item.productId}`}
                        className="flex flex-col gap-1 px-3 py-2.5 text-sm sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="font-medium text-slate-900">{item.productNameSnapshot}</p>
                          <p className="text-xs text-slate-500">
                            Quantidade: {item.quantity} · Preço unitário:{" "}
                            {formatCurrencyBRL(item.unitPriceSnapshot)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-slate-500">Subtotal do item</p>
                          <p className="font-semibold text-slate-900">
                            {formatCurrencyBRL(item.subtotal)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-sm">
                  <span className="text-slate-600">Subtotal do vendedor no pedido</span>
                  <span className="text-base font-semibold text-slate-900">
                    {formatCurrencyBRL(order.sellerSubtotal)}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}

          {pageData && pageData.totalPages > 1 ? (
            <div className="flex items-center justify-between pt-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 0}
                onClick={() => setPage((prev) => Math.max(0, prev - 1))}
              >
                Anterior
              </Button>
              <span className="text-xs text-slate-600">
                Página {pageData.currentPage + 1} de {pageData.totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={page + 1 >= pageData.totalPages}
                onClick={() => setPage((prev) => prev + 1)}
              >
                Próxima
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
