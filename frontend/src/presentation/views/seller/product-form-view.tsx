"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { useSession } from "@/presentation/viewmodels/use-session";
import { useProductForm } from "@/presentation/viewmodels/use-product-form";
import { Input } from "@/presentation/components/ui/input";
import { Textarea } from "@/presentation/components/ui/textarea";
import { Button } from "@/presentation/components/ui/button";
import { CategorySelector } from "@/presentation/components/ui/category-selector";
import { ImageUpload } from "@/presentation/components/ui/image-upload";
import { ImagePreviewCarousel } from "@/presentation/components/ui/image-preview-carousel";
import { PRODUCT_CATEGORIES } from "@/presentation/validation/product";

const EMPTY_IMAGES: File[] = [];

export function ProductFormView() {
  const { user, isAuthenticated, isLoading: isAuthLoading } = useSession();
  const {
    form,
    submitProduct,
    isSubmitting,
    isSuccess,
    uploadedImageCount,
    errorMessage,
    uploadRetry,
    retryUpload,
    isRetrying,
    resetForm,
  } = useProductForm();

  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = form;

  const watchedValues = watch();
  const images: File[] = watchedValues.images ?? EMPTY_IMAGES;
  const selectedCategoryObj = PRODUCT_CATEGORIES.find(
    (c) => c.id === watchedValues.category,
  );
  const previewUrls = useMemo(
    () =>
      images.map((file) =>
        typeof window === "undefined" ? "" : URL.createObjectURL(file),
      ),
    [images],
  );

  useEffect(() => {
    return () => {
      previewUrls.forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    };
  }, [previewUrls]);

  const previewImages = previewUrls.map((src, index) => ({
    src,
    alt: watchedValues.name
      ? `Foto ${index + 1} de ${watchedValues.name}`
      : `Foto ${index + 1} do produto`,
  }));

  const imagesError =
    typeof errors.images?.message === "string"
      ? errors.images.message
      : (errors.images as unknown as Array<{ message?: string }> | undefined)?.[0]?.message;

  const formattedPrice = watchedValues.price
    ? Number(watchedValues.price).toFixed(2)
    : "0.00";

  if (isAuthLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="size-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
          <p className="text-sm text-slate-500">Carregando formulário…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-slate-900">Acesso Restrito</h2>
        <p className="mt-2 text-sm text-slate-600">
          Você precisa estar conectado à sua conta para cadastrar e vender produtos.
        </p>
        <div className="mt-6">
          <Link
            href="/login?redirect=/seller/products/new"
            className="inline-flex h-10 items-center justify-center rounded-lg bg-brand-600 px-5 text-sm font-medium text-white hover:bg-brand-700"
          >
            Fazer login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      <div>
        <nav className="mb-2 flex items-center gap-2 text-xs text-slate-500">
          <Link href="/seller/products" className="transition-colors hover:text-slate-800">
            Meus produtos
          </Link>
          <span>/</span>
          <span className="font-medium text-slate-800">Novo Produto</span>
        </nav>

        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Cadastrar Novo Produto
            </h1>
            <p className="text-sm text-slate-500">
              Preencha os dados do anúncio para disponibilizar seu item à venda no marketplace.
            </p>
          </div>
          <Link
            href="/seller/products"
            className="self-start text-xs font-semibold text-slate-600 hover:text-slate-900 sm:self-auto"
          >
            Voltar ao painel
          </Link>
        </div>
      </div>

      {isSuccess ? (
        <div className="animate-fadeIn rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900">
          <div className="flex items-start gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
              <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-emerald-950">
                Produto publicado com sucesso!
              </h3>
              <p className="text-sm text-emerald-800">
                O produto já está no catálogo
                {uploadedImageCount > 0
                  ? ` e ${uploadedImageCount} ${uploadedImageCount === 1 ? "foto foi enviada" : "fotos foram enviadas"}.`
                  : " e está pronto para ser comercializado."}
              </p>
              <div className="flex flex-wrap gap-3 pt-3">
                <Button type="button" size="sm" variant="primary" onClick={resetForm}>
                  Cadastrar outro produto
                </Button>
                <Link
                  href="/seller/products"
                  className="inline-flex h-9 items-center justify-center rounded-lg border border-emerald-300 bg-white px-3 text-sm font-medium text-emerald-800 hover:bg-emerald-100/50"
                >
                  Meus produtos
                </Link>
                <Link
                  href="/"
                  className="inline-flex h-9 items-center justify-center rounded-lg px-3 text-sm font-medium text-emerald-700 hover:text-emerald-950"
                >
                  Ir para o Catálogo
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {errorMessage ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2">
              <svg className="mt-0.5 size-5 shrink-0 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{errorMessage}</span>
            </div>
            {uploadRetry ? (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                isLoading={isRetrying}
                onClick={retryUpload}
                className="shrink-0"
              >
                Tentar enviar imagens novamente
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <form onSubmit={submitProduct} className="space-y-6">
            <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">
                  1. Categoria do Produto
                </h2>
                <p className="text-xs text-slate-500">
                  Identifique o segmento para facilitar as buscas dos compradores.
                </p>
              </div>

              <CategorySelector
                value={watchedValues.category}
                onChange={(catId) => setValue("category", catId, { shouldValidate: true })}
                error={errors.category?.message}
              />
            </div>

            <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">
                  2. Informações Gerais
                </h2>
                <p className="text-xs text-slate-500">
                  Defina o título comercial, preço e controle de estoque.
                </p>
              </div>

              <Input
                label="Nome do Produto *"
                placeholder="Ex: Camiseta Streetwear Preta 100% Algodão"
                error={errors.name?.message}
                hint="Dica: seja específico e inclua modelo ou cor no título."
                {...register("name")}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Valor de Venda (R$) *"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0,00"
                  error={errors.price?.message}
                  {...register("price", { valueAsNumber: true })}
                />

                <Input
                  label="Estoque Inicial *"
                  type="number"
                  step="1"
                  min="0"
                  placeholder="0"
                  error={errors.stock?.message}
                  hint="Quantidade física pronta para envio"
                  {...register("stock", { valueAsNumber: true })}
                />
              </div>

              <Textarea
                label="Descrição Detalhada"
                rows={4}
                placeholder="Descreva detalhes como medidas, material, condições de uso e características especiais…"
                error={errors.description?.message}
                hint="Até 1000 caracteres."
                {...register("description")}
              />
            </div>

            <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">
                  3. Fotos do Produto
                </h2>
                <p className="text-xs text-slate-500">
                  Envie fotos reais do seu item. A primeira imagem será a capa do anúncio.
                </p>
              </div>

              <ImageUpload
                files={images}
                onChange={(nextImages) =>
                  setValue("images", nextImages, { shouldValidate: true, shouldDirty: true })
                }
                error={imagesError}
                hint="Você pode enviar até 10 imagens. A capa aparece primeiro no catálogo."
                disabled={isSubmitting || isRetrying}
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Link
                href="/seller/products"
                className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Cancelar
              </Link>
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSubmitting}
                disabled={isRetrying}
                className="px-6"
              >
                Publicar Produto
              </Button>
            </div>
          </form>
        </div>

        <div className="space-y-4 lg:col-span-5 lg:sticky lg:top-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <span className="flex size-2 animate-pulse rounded-full bg-emerald-500" />
                  Pré-visualização do Anúncio
                </h3>
                <p className="text-[11px] text-slate-500">
                  Veja como os clientes visualizarão seu produto no catálogo.
                </p>
              </div>
              <span className="rounded-md bg-yellow-100 px-2 py-0.5 text-[10px] font-bold text-yellow-800">
                NS Marketplace
              </span>
            </div>

            <div className="mx-auto max-w-[280px]">
              <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs transition duration-200 hover:-translate-y-1 hover:shadow-lg">
                <div className="absolute top-3 left-3 z-10">
                  <span className="rounded-full bg-[#3B82F6] px-3 py-0.5 text-[10px] font-bold tracking-wide text-white shadow-sm">
                    Novo
                  </span>
                </div>

                <ImagePreviewCarousel images={previewImages} className="mb-3" />

                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    {selectedCategoryObj ? (
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-600">
                        {selectedCategoryObj.label}
                      </span>
                    ) : (
                      <span className="text-[10px] font-medium text-slate-400">
                        Categoria não selecionada
                      </span>
                    )}

                    <h4 className="mt-0.5 line-clamp-2 text-sm font-semibold text-slate-900 group-hover:text-blue-600">
                      {watchedValues.name || "Nome do produto será exibido aqui"}
                    </h4>

                    <p className="mt-1 line-clamp-2 min-h-[32px] text-xs text-slate-500">
                      {watchedValues.description || "A descrição inserida no formulário aparecerá resumida aqui."}
                    </p>
                  </div>

                  <div className="mt-3 flex items-baseline gap-2 border-t border-slate-100 pt-2">
                    <span className="text-base font-bold text-emerald-600">
                      {`R$ ${formattedPrice}`}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Estoque: {watchedValues.stock ?? 0} unid.</span>
                    <span className="font-medium text-emerald-600">Disponível</span>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
