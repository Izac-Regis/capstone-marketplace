"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/presentation/components/ui/button";
import { Card, CardContent } from "@/presentation/components/ui/card";
import { getErrorMessage } from "@/presentation/lib/error-message";
import { formatCurrencyBRL } from "@/presentation/lib/format";
import { formatOrderStatus, formatPaymentStatus } from "@/presentation/lib/order-labels";
import { useBuyerOrderDetail } from "@/presentation/viewmodels/use-orders";

export function OrderDetailView({ orderId }: { orderId: string }) {
  const { user, isAuthenticated, isSessionLoading, order, isLoading, isError, error, refetch } =
    useBuyerOrderDetail(orderId);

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
          <p className="text-sm text-slate-600">Faça login para visualizar os detalhes do pedido.</p>
          <Link href="/login" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            Ir para login
          </Link>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return <div className="h-48 animate-pulse rounded-xl border border-slate-200 bg-slate-100" />;
  }

  if (isError || !order) {
    return (
      <Card>
        <CardContent className="space-y-3 p-6 text-center">
          <p className="text-sm text-red-700">
            {error ? getErrorMessage(error) : "Pedido não encontrado."}
          </p>
          <div className="flex justify-center gap-3">
            <Button variant="secondary" size="sm" onClick={() => void refetch()}>
              Tentar novamente
            </Button>
            <Link href="/orders" className="text-sm font-medium text-brand-600 hover:text-brand-700">
              Voltar aos pedidos
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
            Detalhes do pedido
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">Pedido #{order.id}</h1>
        </div>
        <Link href="/orders" className="text-sm font-medium text-brand-600 hover:text-brand-700">
          Voltar aos pedidos
        </Link>
      </div>

      <Card>
        <CardContent className="space-y-4 p-5">
          <div className="grid gap-3 text-sm sm:grid-cols-3">
            <div>
              <p className="text-xs text-slate-500">Data</p>
              <p className="font-medium text-slate-900">
                {new Date(order.createdAt).toLocaleString("pt-BR")}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Status do pedido</p>
              <p className="font-semibold text-slate-900">
                {formatOrderStatus(order.requestStatus)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Status do pagamento</p>
              <p
                className={`font-semibold ${
                  order.paymentStatus === "APPROVED" ? "text-emerald-700" : "text-amber-700"
                }`}
              >
                {formatPaymentStatus(order.paymentStatus)}
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-100 border-t border-slate-100 pt-3">
            {order.itens.map((item) => (
              <div
                key={`${order.id}-${item.productId}`}
                className="flex flex-col gap-3 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {item.productImageUrlSnapshot ? (
                    <Image
                      src={item.productImageUrlSnapshot}
                      alt={item.productNameSnapshot}
                      width={56}
                      height={56}
                      className="h-14 w-14 shrink-0 rounded-md border border-slate-200 object-cover"
                    />
                  ) : null}
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900">{item.productNameSnapshot}</p>
                    <p className="text-xs text-slate-500">
                      Vendedor: {item.sellerId} · {item.quantity}x{" "}
                      {formatCurrencyBRL(item.unitPriceSnapshot)}
                    </p>
                    {item.productCategorySnapshot ? (
                      <p className="text-xs text-slate-500">Categoria: {item.productCategorySnapshot}</p>
                    ) : null}
                    {item.productDescriptionSnapshot ? (
                      <p className="mt-1 text-xs text-slate-600">{item.productDescriptionSnapshot}</p>
                    ) : null}
                    {item.snapshottedAt ? (
                      <p className="text-xs text-slate-400">
                        Snapshot em {new Date(item.snapshottedAt).toLocaleString("pt-BR")}
                      </p>
                    ) : null}
                  </div>
                </div>
                <p className="font-semibold text-slate-900">{formatCurrencyBRL(item.subtotal)}</p>
              </div>
            ))}
          </div>

          <div className="flex justify-end border-t border-slate-100 pt-3">
            <p className="text-lg font-bold text-slate-900">
              Total: {formatCurrencyBRL(order.totalPrice)}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
