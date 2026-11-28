import type { Product } from "@/domain/entities/product";
import { ProductImage } from "@/presentation/components/product-image";
import { Button } from "@/presentation/components/ui/button";
import { Card, CardContent } from "@/presentation/components/ui/card";
import { formatCurrencyBRL } from "@/presentation/lib/format";
import { PRODUCT_CATEGORIES } from "@/presentation/validation/product";

export interface SellerProductItemProps {
  product: Product;
  onEdit: (product: Product) => void;
  onInactivate: (productId: string) => void;
  onActivate: (productId: string) => void;
  isChangingStatus?: boolean;
}

export function SellerProductItem({
  product,
  onEdit,
  onInactivate,
  onActivate,
  isChangingStatus = false,
}: SellerProductItemProps) {
  const imageUrl = product.images?.[0];
  const categoryLabel = PRODUCT_CATEGORIES.find(
    (category) => category.id === product.category || category.label === product.category,
  )?.label;
  const stock = Number(product.stock);

  return (
    <Card data-testid="seller-product-item" className="transition-shadow hover:shadow-sm">
      <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 items-start gap-4">
          <div className="relative size-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            <ProductImage src={imageUrl} alt={product.name} sizes="64px" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-sm font-semibold text-slate-900">{product.name}</h3>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  product.isActive
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                <span
                  className={`size-1.5 rounded-full ${
                    product.isActive ? "bg-emerald-500" : "bg-slate-400"
                  }`}
                />
                {product.isActive ? "Ativo" : "Inativo"}
              </span>
              {categoryLabel ? (
                <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                  {categoryLabel}
                </span>
              ) : null}
            </div>

            {product.description ? (
              <p className="mt-1 line-clamp-1 text-xs text-slate-500">{product.description}</p>
            ) : null}

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
              <span>
                <span className="font-medium text-slate-700">Preço:</span>{" "}
                <span className="font-semibold text-emerald-700">{formatCurrencyBRL(Number(product.price))}</span>
              </span>
              <span>
                <span className="font-medium text-slate-700">Estoque:</span>{" "}
                <span
                  className={
                    stock === 0
                      ? "font-semibold text-red-600"
                      : stock <= 5
                        ? "font-semibold text-amber-600"
                        : "font-semibold text-slate-800"
                  }
                >
                  {stock} {stock === 1 ? "unidade" : "unidades"}
                </span>
              </span>
              {!product.isActive ? (
                <span className="text-slate-500">Fora das buscas</span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onEdit(product)}
            aria-label={`Editar ${product.name}`}
            className="gap-1.5"
          >
            <svg className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
              />
            </svg>
            Editar
          </Button>

          {product.isActive ? (
            <Button
              variant="danger"
              size="sm"
              isLoading={isChangingStatus}
              onClick={() => onInactivate(product.id)}
              aria-label={`Inativar ${product.name}`}
            >
              Inativar
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              isLoading={isChangingStatus}
              onClick={() => onActivate(product.id)}
              aria-label={`Reativar ${product.name}`}
            >
              Reativar
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
