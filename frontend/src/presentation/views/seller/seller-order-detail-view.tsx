"use client";

import Link from "next/link";
import { Button } from "@/presentation/components/ui/button";
import { Card, CardContent } from "@/presentation/components/ui/card";
import { getErrorMessage } from "@/presentation/lib/error-message";
import { formatCurrencyBRL } from "@/presentation/lib/format";
import { useSellerOrderDetail } from "@/presentation/viewmodels/use-orders";

export function SellerOrderDetailView({ orderId }: { orderId: string }) {
  const { user, isAuthenticated, isSeller, isSessionLoading, order, isLoading, isError, error, refetch } =
    useSellerOrderDetail(orderId);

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
            Faça login com uma conta de vendedor para visualizar os detalhes do pedido.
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
          <h1 className="text-lg font-semibold text-slate-900">Área exclusiva para vendedores</h1>
          <p className="text-sm text-slate-600">
            Sua conta não possui o papel de vendedor (SELLER) necessário para acessar este pedido.
          </p>
          <Link href="/account" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            Voltar para minha conta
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
            {error ? getErrorMessage(error) : "Pedido não encontrado para este vendedor."}
          </p>
          <div className="flex justify-center gap-3">
            <Button variant="secondary" size="sm" onClick={() => void refetch()}>
              Tentar novamente
            </Button>
            <Link
              href="/seller/orders"
              className="text-sm font-medium text-brand-600 hover:text-brand-700"
            >
              Voltar aos pedidos recebidos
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
            Painel do vendedor
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">Pedido #{order.requestId}</h1>
        </div>
        <Link
          href="/seller/orders"
          className="text-sm font-medium text-brand-600 hover:text-brand-700"
        >
          Voltar aos pedidos recebidos
        </Link>
      </div>

      <Card>
        <CardContent className="space-y-4 p-5">
          <div className="grid gap-3 text-sm sm:grid-cols-3">
            <div>
              <p className="text-xs text-slate-500">Data</p>
              <p className="font-medium text-slate-900">
                {new Date(order.requestDate).toLocaleString("pt-BR")}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Status do pedido</p>
              <p className="font-semibold text-slate-900">{order.requestStatus}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Status do pagamento</p>
              <p className="font-semibold text-emerald-700">{order.paymentStatus}</p>
            </div>
          </div>

          <div className="divide-y divide-slate-100 border-t border-slate-100 pt-3">
            {order.sellerItems.map((item) => (
              <div
                key={`${order.requestId}-${item.productId}`}
                className="flex flex-col gap-1 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium text-slate-900">{item.productNameSnapshot}</p>
                  <p className="text-xs text-slate-500">
                    {item.quantity}x {formatCurrencyBRL(item.unitPriceSnapshot)}
                  </p>
                </div>
                <p className="font-semibold text-slate-900">{formatCurrencyBRL(item.subtotal)}</p>
              </div>
            ))}
          </div>

          <div className="flex justify-end border-t border-slate-100 pt-3">
            <p className="text-lg font-bold text-slate-900">
              Subtotal do vendedor: {formatCurrencyBRL(order.sellerSubtotal)}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
