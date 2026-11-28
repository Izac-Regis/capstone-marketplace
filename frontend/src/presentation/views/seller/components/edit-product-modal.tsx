"use client";

import { useEffect, useRef, type ChangeEvent } from "react";
import { useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Product } from "@/domain/entities/product";
import { ProductImage } from "@/presentation/components/product-image";
import { Button } from "@/presentation/components/ui/button";
import { Input } from "@/presentation/components/ui/input";
import { Textarea } from "@/presentation/components/ui/textarea";
import { PRODUCT_CATEGORIES, editProductSchema, type EditProductFormValues } from "@/presentation/validation/product";

export interface EditProductModalProps {
  isOpen: boolean;
  product: Product | null;
  images: string[];
  onClose: () => void;
  onSubmit: (values: EditProductFormValues) => Promise<void>;
  isLoading: boolean;
  errorMessage?: string | null;
  onUploadImages: (files: File[]) => Promise<void>;
  onDeleteImage: (imageUrl: string) => Promise<void>;
  isChangingImages: boolean;
  imageError?: string | null;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [href], [tabindex]:not([tabindex="-1"])';
const MAX_IMAGES = 10;

export function EditProductModal({
  isOpen,
  product,
  images,
  onClose,
  onSubmit,
  isLoading,
  errorMessage,
  onUploadImages,
  onDeleteImage,
  isChangingImages,
  imageError,
}: EditProductModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const isLoadingRef = useRef(isLoading);

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors },
  } = useForm<EditProductFormValues>({
    resolver: zodResolver(editProductSchema),
    mode: "onBlur",
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      stock: 0,
      isActive: true,
    },
  });

  useEffect(() => {
    onCloseRef.current = onClose;
    isLoadingRef.current = isLoading;
  }, [onClose, isLoading]);

  useEffect(() => {
    if (!isOpen || !product) return;

    reset({
      name: product.name,
      description: product.description ?? "",
      price: Number(product.price),
      stock: Number(product.stock),
      isActive: product.isActive,
    });
  }, [isOpen, product, reset]);

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const frame = requestAnimationFrame(() => {
      dialogRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isLoadingRef.current) {
        onCloseRef.current();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((element) => element.getClientRects().length > 0);

      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [isOpen]);

  const isActive = useWatch({ control, name: "isActive" });
  const categoryLabel = PRODUCT_CATEGORIES.find(
    (category) => category.id === product?.category || category.label === product?.category,
  )?.label;
  const availableSlots = Math.max(0, MAX_IMAGES - images.length);

  if (!isOpen || !product) return null;

  const handleFormSubmit: SubmitHandler<EditProductFormValues> = async (values) => {
    await onSubmit(values);
  };

  const handleFilesChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []).slice(0, availableSlots);
    event.target.value = "";
    if (files.length > 0) void onUploadImages(files);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isLoading) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-product-title"
        aria-describedby="edit-product-description"
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                />
              </svg>
            </div>
            <div>
              <h2 id="edit-product-title" className="text-lg font-semibold text-slate-900">
                Editar produto
              </h2>
              <p id="edit-product-description" className="mt-0.5 text-xs text-slate-500">
                Ajuste as informações do anúncio. As alterações aparecem no catálogo na hora.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            aria-label="Fechar edição"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none disabled:opacity-50"
          >
            <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-800">
                    Fotos do anúncio ({images.length}/{MAX_IMAGES})
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {availableSlots > 0
                      ? "JPEG, PNG ou WebP até 5 MB. A primeira foto é a capa."
                      : "Limite de 10 fotos atingido. Remova uma para adicionar outra."}
                  </p>
                </div>
                <label
                  className={`cursor-pointer rounded-lg border border-brand-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-50 focus-within:ring-2 focus-within:ring-brand-500 ${
                    availableSlots === 0 || isChangingImages || isLoading
                      ? "pointer-events-none opacity-50"
                      : ""
                  }`}
                >
                  Adicionar fotos
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    className="sr-only"
                    disabled={availableSlots === 0 || isChangingImages || isLoading}
                    onChange={handleFilesChange}
                  />
                </label>
              </div>

              {images.length > 0 ? (
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                  {images.map((imageUrl, index) => (
                    <div
                      key={`${imageUrl}-${index}`}
                      className="group relative size-20 overflow-hidden rounded-lg border border-slate-200 bg-white"
                    >
                      <ProductImage
                        src={imageUrl}
                        alt={`Foto ${index + 1} de ${product.name}`}
                        label={`Foto ${index + 1}`}
                        sizes="80px"
                      />
                      <button
                        type="button"
                        onClick={() => void onDeleteImage(imageUrl)}
                        disabled={isChangingImages || isLoading}
                        aria-label={`Remover foto ${index + 1}`}
                        className="absolute inset-x-0 bottom-0 bg-slate-950/70 px-1 py-1 text-[10px] font-medium text-white opacity-100 transition disabled:opacity-50 sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        Remover
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-lg border border-dashed border-slate-300 bg-white px-3 py-4 text-center text-xs text-slate-500">
                  Nenhuma foto cadastrada. Adicione pelo menos uma para o anúncio.
                </p>
              )}

              {categoryLabel ? (
                <p className="text-[11px] text-slate-500">
                  Categoria: <span className="font-medium text-slate-700">{categoryLabel}</span>
                </p>
              ) : null}

              {imageError ? (
                <p role="alert" className="text-xs font-medium text-red-700">
                  {imageError}
                </p>
              ) : null}
            </div>

            {errorMessage ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
              >
                <svg className="mt-0.5 size-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>{errorMessage}</span>
              </div>
            ) : null}

            <Input
              label="Nome do produto *"
              placeholder="Ex: Teclado Mecânico RGB"
              hint="Um nome claro ajuda o comprador a encontrar o item."
              error={errors.name?.message}
              {...register("name")}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Valor de venda (R$) *"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0,00"
                error={errors.price?.message}
                {...register("price", { valueAsNumber: true })}
              />
              <Input
                label="Estoque disponível *"
                type="number"
                step="1"
                min="0"
                placeholder="0"
                hint="Quantidade pronta para envio"
                error={errors.stock?.message}
                {...register("stock", { valueAsNumber: true })}
              />
            </div>

            <Textarea
              label="Descrição"
              rows={3}
              placeholder="Detalhes, especificações ou características especiais…"
              hint="Até 1000 caracteres."
              error={errors.description?.message}
              {...register("description")}
            />

            <label
              htmlFor="edit-product-active"
              className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3"
            >
              <span>
                <span className="block text-xs font-semibold text-slate-800">
                  Disponível para venda
                </span>
                <span className="mt-0.5 block text-[11px] text-slate-500">
                  {isActive
                    ? "Visível no catálogo e pronto para receber pedidos."
                    : "Pausado: não aparece nas buscas nem pode ser comprado."}
                </span>
              </span>
              <input
                id="edit-product-active"
                type="checkbox"
                role="switch"
                aria-checked={Boolean(isActive)}
                className="peer sr-only"
                checked={Boolean(isActive)}
                onChange={(event) => setValue("isActive", event.target.checked, { shouldDirty: true })}
              />
              <span
                aria-hidden="true"
                className="relative h-6 w-11 shrink-0 rounded-full bg-slate-300 transition-colors peer-checked:bg-emerald-600 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500 peer-focus-visible:ring-offset-2 after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5"
              />
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-white px-6 py-4">
            <Button type="button" variant="secondary" onClick={onClose} disabled={isLoading}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" isLoading={isLoading} className="px-5">
              Salvar alterações
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
