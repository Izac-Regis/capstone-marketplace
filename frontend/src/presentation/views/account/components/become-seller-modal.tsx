"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/presentation/components/ui/button";
import { Input } from "@/presentation/components/ui/input";
import { getErrorMessage } from "@/presentation/lib/error-message";
import { useBecomeSeller } from "@/presentation/viewmodels/use-become-seller";
import {
  sellerApplicationSchema,
  type SellerApplicationFormValues,
} from "@/presentation/validation/seller-application";

export interface BecomeSellerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (storeName: string, isApproved: boolean) => void;
}

export function BecomeSellerModal({
  isOpen,
  onClose,
  onSuccess,
}: BecomeSellerModalProps) {
  const { apply, isLoading, error, reset } = useBecomeSeller();

  const {
    register,
    handleSubmit,
    reset: resetForm,
    formState: { errors },
  } = useForm<SellerApplicationFormValues>({
    resolver: zodResolver(sellerApplicationSchema),
    defaultValues: { storeName: "", description: "" },
  });

  // Reseta o formulário e os erros ao abrir o modal
  useEffect(() => {
    if (isOpen) {
      resetForm({ storeName: "", description: "" });
      reset();
    }
  }, [isOpen, resetForm, reset]);

  if (!isOpen) return null;

  const handleFormSubmit = async (values: SellerApplicationFormValues) => {
    try {
      const result = await apply({
        storeName: values.storeName,
        description: values.description || undefined,
      });
      const isApproved = result.status === "APPROVED";
      onSuccess(values.storeName, isApproved);
    } catch {
      // Erro tratado e exposto via `error`
    }
  };

  const errorMessage = error ? getErrorMessage(error) : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="become-seller-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        {/* Cabeçalho */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-emerald-50 p-1.5 text-emerald-600">
                <svg
                  className="size-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.75}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              <h2
                id="become-seller-title"
                className="text-lg font-bold text-slate-900"
              >
                Criar sua loja
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Preencha os dados abaixo para começar a vender no NordeShopping.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors disabled:opacity-50"
            aria-label="Fechar"
          >
            <svg
              className="size-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Formulário */}
        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="mt-5 space-y-4"
          noValidate
        >
          {/* Nome da loja */}
          <Input
            id="store-name"
            label="Nome da loja"
            placeholder="Ex.: Eletrônicos do João"
            error={errors.storeName?.message}
            autoFocus
            autoComplete="off"
            {...register("storeName")}
          />

          {/* Descrição (opcional) */}
          <div className="space-y-1.5">
            <label
              htmlFor="store-description"
              className="block text-sm font-medium text-slate-700"
            >
              Descrição{" "}
              <span className="font-normal text-slate-400">(opcional)</span>
            </label>
            <textarea
              id="store-description"
              rows={3}
              placeholder="Conte um pouco sobre o que você vai vender…"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-brand-500 focus-visible:ring-2 focus-visible:ring-brand-500/30 focus-visible:outline-none resize-none disabled:cursor-not-allowed disabled:bg-slate-100"
              disabled={isLoading}
              {...register("description")}
            />
            {errors.description?.message ? (
              <p className="text-xs font-medium text-red-600">
                {errors.description.message}
              </p>
            ) : null}
          </div>

          {/* Banner informativo */}
          <div className="flex items-start gap-2 rounded-lg bg-brand-50 p-3 text-xs text-brand-700">
            <svg
              className="mt-0.5 size-4 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>
              Sua solicitação será analisada e, após aprovação, você terá acesso
              ao painel de vendedor para cadastrar e gerenciar seus produtos.
            </span>
          </div>

          {/* Erro de API */}
          {errorMessage ? (
            <div className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-xs font-medium text-red-700">
              <svg
                className="mt-0.5 size-4 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>{errorMessage}</span>
            </div>
          ) : null}

          {/* Ações */}
          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              disabled={isLoading}
            >
              {isLoading ? "Enviando…" : "Criar loja"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
