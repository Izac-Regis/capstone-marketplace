"use client";

import Link from "next/link";
import { useState } from "react";

import type { Product } from "@/domain/entities/product";
import { ProductImageCarousel } from "@/presentation/components/product-image-carousel";
import { RatingStars } from "@/presentation/components/rating-stars";
import { formatCurrencyBRL } from "@/presentation/lib/format";

interface ProductCardProps {
  product: Product;
  isFeatured?: boolean;
}

export function ProductCard({ product, isFeatured = true }: ProductCardProps) {
  const formattedPrice = formatCurrencyBRL(Number(product.price));
  const [isHovered, setIsHovered] = useState(false);

  return (
    <Link href={`/products/${product.id}`} className="block focus:outline-none">
      <article
        className="group relative flex flex-col overflow-hidden rounded-2xl bg-white p-3 shadow-xs transition duration-200 hover:-translate-y-1 hover:shadow-lg"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {isFeatured && (
          <div className="absolute left-3 top-3 z-10">
            <span className="rounded-full bg-[#3B82F6] px-3 py-0.5 text-[10px] font-bold tracking-wide text-white shadow-sm">
              Destaque
            </span>
          </div>
        )}

        <div className="mb-3 h-44 w-full rounded-xl bg-slate-50">
          <ProductImageCarousel
            images={product.images}
            alt={product.name}
            label={product.category || "Produto"}
            imageClassName="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            showControls={false}
            autoPlayOnHover
            autoPlayActive={isHovered}
          />
        </div>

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
            {product.ratingCount && product.ratingCount > 0 ? (
              <div className="mt-2 flex items-center gap-1">
                <RatingStars value={product.ratingAverage ?? 0} size="sm" />
                <span className="text-[10px] text-slate-500">({product.ratingCount})</span>
              </div>
            ) : null}
          </div>

          <div className="mt-3 flex items-baseline">
            <span className="text-sm font-bold text-[#FF4081]">{formattedPrice}</span>
          </div>
        </div>
      </article>
    </Link>
  );
}

