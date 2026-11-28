"use client";

import Link from "next/link";
import { useDeferredValue, useState } from "react";
import type { Product } from "@/domain/entities/product";
import { Button } from "@/presentation/components/ui/button";
import { Card, CardContent } from "@/presentation/components/ui/card";
import { useSellerProducts } from "@/presentation/viewmodels/use-seller-products";
import type { EditProductFormValues } from "@/presentation/validation/product";
import { EditProductModal } from "./components/edit-product-modal";
import { SellerProductItem } from "./components/seller-product-item";

export function SellerProductsView() {
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingImages, setEditingImages] = useState<string[]>([]);
  const deferredSearch = useDeferredValue(search);

  const {
    user,
    isSessionLoading,
    isSeller,
    products,
    totalProducts,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
    updateProduct,
    isUpdating,
    updateError,
    resetUpdateState,
    inactivate,
    activate,
    changingStatusId,
    statusError,
    resetStatusError,
    uploadImages,
    deleteImage,
    isChangingImages,
    imageError,
    resetImageState,
  } = useSellerProducts({ search: deferredSearch });

  const handleEdit = (product: Product) => {
    resetUpdateState();
    resetImageState();
    setNotice(null);
    setEditingProduct(product);
    setEditingImages(product.images ?? []);
  };

  const handleSaveEdit = async (values: EditProductFormValues) => {
    if (!editingProduct) return;

    setNotice(null);
    try {
      await updateProduct({ productId: editingProduct.id, values });
      setEditingProduct(null);
      setNotice(`Alterações em "${values.name}" salvas com sucesso.`);
    } catch {
      // O erro é exibido dentro do modal de edição.
    }
  };

  const handleUploadImages = async (files: File[]) => {
    if (!editingProduct) return;

    resetImageState();
    setNotice(null);
    try {
      const result = await uploadImages(editingProduct.id, files);
      setEditingImages(result.images ?? []);
    } catch {
      return;
    }
  };

  const handleDeleteImage = async (imageUrl: string) => {
    if (!editingProduct) return;

    resetImageState();
    setNotice(null);
    try {
      const result = await deleteImage(editingProduct.id, imageUrl);
      setEditingImages(result.images ?? []);
    } catch {
      return;
    }
  };

  const handleInactivate = async (productId: string) => {
    resetStatusError();
    setNotice(null);

    const product = products.find((item) => item.id === productId);
    const confirmed = window.confirm(
      `Inativar "${product?.name ?? "este produto"}"? Ele deixará de aparecer nas buscas e não poderá ser comprado. O histórico de pedidos anteriores será preservado.`,
    );
    if (!confirmed) return;

    try {
      await inactivate(productId);
      setNotice(`"${product?.name ?? "Produto"}" inativado. Você pode reativá-lo quando quiser.`);
    } catch {
      // O erro é exibido no aviso abaixo do cabeçalho.
    }
  };

  const handleActivate = async (productId: string) => {
    resetStatusError();
    setNotice(null);

    const product = products.find((item) => item.id === productId);
    try {
      await activate(productId);
      setNotice(`"${product?.name ?? "Produto"}" reativado e já disponível no catálogo.`);
    } catch {
      // O erro é exibido no aviso abaixo do cabeçalho.
    }
  };

  if (isSessionLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="border-brand-600 size-8 animate-spin rounded-full border-4 border-t-transparent" />
          <p className="text-sm text-slate-500">Carregando painel do vendedor…</p>
        </div>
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
            href="/login?redirect=/seller/products"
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
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-brand-600 text-xs font-semibold uppercase tracking-wide">
            Painel do vendedor
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">Meus produtos</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Edite dados e estoque, pause ou reative seus anúncios. Produtos inativos saem
            das buscas, mas preservam o histórico de pedidos.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/seller/products/new"
            className="bg-brand-600 text-white hover:bg-brand-700 inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium shadow-xs transition-colors"
          >
            <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Novo produto
          </Link>
          <Link
            href="/seller/orders"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Pedidos recebidos
          </Link>
          <Button variant="secondary" size="sm" onClick={() => void refetch()}>
            Atualizar lista
          </Button>
        </div>
      </div>

      {notice ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
        >
          <div className="flex items-start gap-2">
            <svg className="mt-0.5 size-5 shrink-0 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            <span>{notice}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dispensar aviso"
            className="rounded p-0.5 text-emerald-700 hover:text-emerald-900 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
          >
            <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ) : null}

      {statusError ? (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <span>{statusError}</span>
          <button
            type="button"
            onClick={resetStatusError}
            aria-label="Dispensar erro"
            className="rounded p-0.5 text-red-700 hover:text-red-900 focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:outline-none"
          >
            <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ) : null}

      <div className="relative max-w-sm">
        <svg
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar produto por nome…"
          aria-label="Buscar produtos por nome"
          className="focus:border-brand-500 focus:ring-brand-500/20 h-10 w-full rounded-lg border border-slate-300 bg-white pr-9 pl-9 text-sm placeholder:text-slate-400 focus:ring-2 focus:outline-none"
        />
        {search ? (
          <button
            type="button"
            onClick={() => setSearch("")}
            aria-label="Limpar busca"
            className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none"
          >
            <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        ) : null}
      </div>

      {isLoading ? (
        <div className="space-y-3" aria-label="Carregando produtos">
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
              {error ?? "Não foi possível carregar seus produtos."}
            </p>
            <Button variant="secondary" size="sm" onClick={() => void refetch()}>
              Tentar novamente
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {!isLoading && !isError && products.length === 0 ? (
        <Card>
          <CardContent className="space-y-3 p-8 text-center">
            <h2 className="text-sm font-semibold text-slate-900">
              {search ? "Nenhum produto encontrado" : "Você ainda não tem produtos cadastrados"}
            </h2>
            <p className="mx-auto max-w-sm text-xs text-slate-500">
              {search
                ? "Tente outro termo ou limpe a busca para ver todos os seus anúncios."
                : "Cadastre seu primeiro produto para começar a vender no marketplace."}
            </p>
            <div className="flex justify-center gap-2">
              {search ? (
                <Button variant="secondary" size="sm" onClick={() => setSearch("")}>
                  Limpar busca
                </Button>
              ) : (
                <Link
                  href="/seller/products/new"
                  className="bg-brand-600 text-white hover:bg-brand-700 inline-flex h-9 items-center justify-center rounded-lg px-4 text-sm font-medium"
                >
                  Cadastrar primeiro produto
                </Link>
              )}
            </div>
          </CardContent>
        </Card>
      ) : null}

      {!isLoading && !isError && products.length > 0 ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>
              {products.length} {products.length === 1 ? "produto" : "produtos"}
              {!search && totalProducts > products.length
                ? ` de ${totalProducts}`
                : ""}
            </span>
            {isFetching ? <span>Atualizando…</span> : null}
          </div>

          <div className="space-y-2">
            {products.map((product) => (
              <SellerProductItem
                key={product.id}
                product={product}
                onEdit={handleEdit}
                onInactivate={(id) => void handleInactivate(id)}
                onActivate={(id) => void handleActivate(id)}
                isChangingStatus={changingStatusId === product.id}
              />
            ))}
          </div>
        </div>
      ) : null}

      <EditProductModal
        isOpen={Boolean(editingProduct)}
        product={editingProduct}
        images={editingImages}
        onClose={() => setEditingProduct(null)}
        onSubmit={handleSaveEdit}
        isLoading={isUpdating}
        errorMessage={updateError}
        onUploadImages={handleUploadImages}
        onDeleteImage={handleDeleteImage}
        isChangingImages={isChangingImages}
        imageError={imageError}
      />
    </div>
  );
}
