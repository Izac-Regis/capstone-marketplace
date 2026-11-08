import Link from "next/link";
import type { Product } from "@/domain/entities/product";

const priceFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function ProductCard({ product }: { product: Product }) {
  const image = product.images[0];

  return (
    <article className="group border-slate-200 flex flex-col overflow-hidden rounded-xl border bg-white shadow-sm">
      <Link href={`/products/${product.id}`} className="block">
        <div
          role="img"
          aria-label={product.name}
          className="bg-slate-100 aspect-square w-full bg-cover bg-center transition-transform duration-200 group-hover:scale-[1.02]"
          style={image ? { backgroundImage: `url(${image})` } : undefined}
        >
          {image ? null : (
            <div className="text-slate-300 flex h-full items-center justify-center text-3xl font-semibold">
              {product.name.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        {product.category ? (
          <span className="text-brand-600 text-xs font-medium tracking-wide uppercase">
            {product.category}
          </span>
        ) : null}

        <Link
          href={`/products/${product.id}`}
          className="text-slate-900 hover:text-brand-700 line-clamp-2 text-sm font-medium"
        >
          {product.name}
        </Link>

        <p className="text-slate-900 mt-auto text-lg font-semibold">
          {priceFormatter.format(product.price)}
        </p>
        <p className="text-slate-500 text-xs">{product.stock} em estoque</p>
      </div>
    </article>
  );
}
