import type { Product } from "@/domain/entities/product";
import { Button } from "@/presentation/components/ui/button";
import { Card, CardContent } from "@/presentation/components/ui/card";
import { formatCurrencyBRL } from "@/presentation/lib/format";

export interface SellerProductItemProps {
  product: Product;
  onInactivate: (productId: string) => void;
  isInactivating?: boolean;
}

export function SellerProductItem({
  product,
  onInactivate,
  isInactivating = false,
}: SellerProductItemProps) {
  const price = formatCurrencyBRL(Number(product.price));

  return (
    <Card data-testid="seller-product-item">
      <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-slate-900">
              {product.name}
            </h3>
            <span
              className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                product.isActive
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {product.isActive ? "Ativo" : "Inativo"}
            </span>
          </div>
          {product.description ? (
            <p className="mt-1 line-clamp-2 text-xs text-slate-500">
              {product.description}
            </p>
          ) : null}
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
            <span>
              <span className="font-medium text-slate-700">Preço:</span> {price}
            </span>
            <span>
              <span className="font-medium text-slate-700">Estoque:</span>{" "}
              {product.stock}
            </span>
            {product.category ? (
              <span>
                <span className="font-medium text-slate-700">Categoria:</span>{" "}
                {product.category}
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {product.isActive ? (
            <Button
              variant="danger"
              size="sm"
              isLoading={isInactivating}
              onClick={() => onInactivate(product.id)}
              aria-label={`Inativar ${product.name}`}
            >
              Inativar
            </Button>
          ) : (
            <span className="text-xs font-medium text-slate-500">
              Produto inativo
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
