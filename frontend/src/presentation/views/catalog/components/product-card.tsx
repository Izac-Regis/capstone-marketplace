"use client";

import Image from "next/image";
import Link from "next/link";

import type { Product } from "@/domain/entities/product";

interface ProductCardProps {
  product: Product;
  isFeatured?: boolean;
}

export function ProductCard({ product, isFeatured = true }: ProductCardProps) {
  const formattedPrice = Number(product.price).toFixed(2);
  const fakeOriginalPrice = (Number(product.price) * 1.4).toFixed(2);
  const imageUrl = product.images && product.images.length > 0 ? product.images[0] : null;

  return (
    <Link href={`/products/${product.id}`} className="block focus:outline-none">
      <article className="group relative flex flex-col overflow-hidden rounded-2xl bg-white p-3 shadow-xs transition duration-200 hover:-translate-y-1 hover:shadow-lg">
        {/* Badge Featured */}
        {isFeatured && (
          <div className="absolute top-3 left-3 z-10">
            <span className="rounded-full bg-[#3B82F6] px-3 py-0.5 text-[10px] font-bold tracking-wide text-white shadow-sm">
              Featured
            </span>
          </div>
        )}

        {/* Imagem do Produto com Fallback estilizado */}
        <div className="relative mb-3 flex h-44 w-full items-center justify-center overflow-hidden rounded-xl bg-slate-50">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-slate-300">
              <svg className="size-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span className="mt-1 text-[11px] font-medium text-slate-400">
                {product.category || "Produto"}
              </span>
            </div>
          )}
        </div>

        {/* Informações */}
        <div className="flex flex-1 flex-col justify-between">
          <div>
            {product.category && (
              <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-600">
                {product.category}
              </span>
            )}
            <h3 className="line-clamp-1 text-sm font-semibold text-slate-900 group-hover:text-blue-600">
              {product.name}
            </h3>
            {product.description && (
              <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                {product.description}
              </p>
            )}
          </div>

          {/* Preços */}
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-sm font-bold text-[#FF4081]">
              {`USD ${formattedPrice}`}
            </span>
            <span className="text-xs text-slate-400 line-through">
              {`USD ${fakeOriginalPrice}`}
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}

