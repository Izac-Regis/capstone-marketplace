"use client";

import Link from "next/link";
import { useState } from "react";
import type { CartItem } from "@/domain/entities/cart";
import type { PaymentMethod } from "@/domain/entities/order";
import { Button } from "@/presentation/components/ui/button";
import { Card, CardContent } from "@/presentation/components/ui/card";
import { getErrorMessage } from "@/presentation/lib/error-message";
import { formatCurrencyBRL } from "@/presentation/lib/format";
import {
  formatOrderStatus,
  formatPaymentMethod,
  formatPaymentStatus,
} from "@/presentation/lib/order-labels";
import { useCheckout } from "@/presentation/viewmodels/use-checkout";

const PAYMENT_OPTIONS: Array<{ value: PaymentMethod; description: string }> = [
  {
    value: "CREDIT_CARD_MOCK",
    description: "Aprovação imediata.",
  },
  {
    value: "PIX",
    description: "Confirmação instantânea.",
  },
  {
    value: "BOLETO",
    description: "Pagamento via boleto.",
  },
];

export function CheckoutView() {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CREDIT_CARD_MOCK");

  const {
    user,
    isAuthenticated,
    isSessionLoading,
    items,
    totalPrice,
    isCartLoading,
    isCartError,
    cartError,
    refetchCart,
    confirmCheckout,
    isConfirming,
    checkoutResult,
    checkoutError,
    resetCheckout,
  } = useCheckout();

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
          <p className="text-sm text-slate-600">Faça login para revisar e confirmar sua compra.</p>
          <Link href="/login" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            Ir para login
          </Link>
        </CardContent>
      </Card>
    );
  }

  if (checkoutResult) {
    return (
      <div className="space-y-6">
        <Card className="border-emerald-200 bg-emerald-50/70">
          <CardContent className="space-y-4 p-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                  Compra confirmada
                </p>
                <h1 className="mt-1 text-2xl font-semibold text-slate-900">
                  Pedido #{checkoutResult.id}
                </h1>
              </div>
              <span className="inline-flex w-fit items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                Pagamento aprovado
              </span>
            </div>

            <div className="grid gap-3 rounded-lg border border-emerald-200 bg-white p-4 text-sm sm:grid-cols-3">
              <div>
                <p className="text-xs text-slate-500">Status do pedido</p>
                <p className="font-semibold text-slate-900">
                  {formatOrderStatus(checkoutResult.requestStatus)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Status do pagamento</p>
                <p className="font-semibold text-slate-900">
                  {formatPaymentStatus(checkoutResult.paymentStatus)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Método de pagamento</p>
                <p className="font-semibold text-slate-900">
                  {formatPaymentMethod(checkoutResult.simulatedPaymentMethod)}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-sm font-semibold text-slate-900">Itens do pedido (snapshot)</h2>
              <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
                {checkoutResult.items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex flex-col gap-1 p-3 text-sm sm:flex-row sm:items-center sm:justify-between"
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
            </div>

            <div className="flex flex-col gap-3 border-t border-emerald-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs text-slate-600">Total pago</p>
                <p className="text-xl font-bold text-slate-900">
                  {formatCurrencyBRL(checkoutResult.totalValue)}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/orders"
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700"
                >
                  Ver meus pedidos
                </Link>
                <Link
                  href="/"
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Continuar comprando
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const groupedItems = items.reduce<Record<string, CartItem[]>>((groups, item) => {
    const sellerItems = groups[item.sellerId] ?? [];
    sellerItems.push(item);
    groups[item.sellerId] = sellerItems;
    return groups;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">Checkout</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">
            Revisão e confirmação da compra
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Confira os itens, o agrupamento por vendedor e escolha a forma de pagamento.
          </p>
        </div>
        <Link href="/cart" className="text-sm font-medium text-brand-600 hover:text-brand-700">
          Voltar ao carrinho
        </Link>
      </div>

      {checkoutError ? (
        <div
          role="alert"
          className="space-y-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <p className="font-semibold">Não foi possível concluir a compra</p>
          <p>{getErrorMessage(checkoutError)}</p>
          <p className="text-xs text-red-700">
            Seu carrinho foi preservado e nenhum estoque foi debitado.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link href="/cart" className="font-semibold underline">
              Revisar carrinho
            </Link>
            <button
              type="button"
              onClick={() => resetCheckout()}
              className="font-semibold underline"
            >
              Limpar aviso
            </button>
          </div>
        </div>
      ) : null}

      {isCartLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="h-24 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
      ) : null}

      {!isCartLoading && isCartError ? (
        <Card>
          <CardContent className="space-y-3 p-6 text-center">
            <p className="text-sm text-red-700">
              {cartError ? getErrorMessage(cartError) : "Erro ao carregar itens para revisão."}
            </p>
            <Button variant="secondary" size="sm" onClick={() => void refetchCart()}>
              Tentar novamente
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {!isCartLoading && !isCartError && items.length === 0 ? (
        <Card>
          <CardContent className="space-y-3 p-8 text-center">
            <h2 className="text-sm font-semibold text-slate-900">Seu carrinho está vazio</h2>
            <p className="text-xs text-slate-500">
              Adicione produtos antes de prosseguir para o checkout.
            </p>
            <Link href="/" className="text-sm font-medium text-brand-600 hover:text-brand-700">
              Explorar produtos
            </Link>
          </CardContent>
        </Card>
      ) : null}

      {!isCartLoading && !isCartError && items.length > 0 ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {Object.entries(groupedItems).map(([sellerId, sellerItems]) => {
              const sellerSubtotal = sellerItems.reduce((sum, item) => sum + item.subtotal, 0);
              return (
                <Card key={sellerId}>
                  <CardContent className="space-y-3 p-5">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <h2 className="text-sm font-semibold text-slate-800">
                        Vendedor: {sellerId}
                      </h2>
                      <span className="text-xs font-medium text-slate-600">
                        Subtotal: {formatCurrencyBRL(sellerSubtotal)}
                      </span>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {sellerItems.map((item) => (
                        <div
                          key={item.productId}
                          className="flex items-center justify-between py-2 text-sm"
                        >
                          <div>
                            <p className="font-medium text-slate-900">{item.nameProduct}</p>
                            <p className="text-xs text-slate-500">
                              {item.quantity}x {formatCurrencyBRL(item.unitPrice)}
                            </p>
                          </div>
                          <p className="font-semibold text-slate-900">
                            {formatCurrencyBRL(item.subtotal)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="space-y-4">
            <Card>
              <CardContent className="space-y-4 p-5">
                <h2 className="text-base font-semibold text-slate-900">Forma de pagamento</h2>
                <fieldset className="space-y-2">
                  <legend className="sr-only">Forma de pagamento</legend>
                  {PAYMENT_OPTIONS.map((option) => (
                    <label
                      key={option.value}
                      className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50"
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={option.value}
                        checked={paymentMethod === option.value}
                        onChange={() => setPaymentMethod(option.value)}
                        className="mt-1"
                      />
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {formatPaymentMethod(option.value)}
                        </p>
                        <p className="text-xs text-slate-500">{option.description}</p>
                      </div>
                    </label>
                  ))}
                </fieldset>

                <div className="border-t border-slate-200 pt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">Total do pedido</span>
                    <span className="text-xl font-bold text-slate-900">
                      {formatCurrencyBRL(totalPrice)}
                    </span>
                  </div>
                </div>

                <Button
                  size="lg"
                  className="w-full"
                  isLoading={isConfirming}
                  disabled={items.length === 0 || isConfirming}
                  onClick={() =>
                    void confirmCheckout({
                      paymentMethod,
                      expectedTotal: totalPrice,
                    }).catch(() => undefined)
                  }
                >
                  Confirmar compra
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : null}
    </div>
  );
}
