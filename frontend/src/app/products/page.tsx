import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductCatalog } from "@/presentation/views/products/product-catalog";
import { ProductGridSkeleton } from "@/presentation/views/products/product-grid-skeleton";

export const metadata: Metadata = { title: "Catálogo" };

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <ProductGridSkeleton />
        </div>
      }
    >
      <ProductCatalog />
    </Suspense>
  );
}
