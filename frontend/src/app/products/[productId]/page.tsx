import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Page } from "@/domain/entities/common";
import type { Review } from "@/domain/entities/review";
import { isAppError } from "@/domain/errors/app-error";
import { getServerContainer } from "@/infrastructure/server-container";
import { ProductDetailView } from "@/presentation/views/product/product-detail-view";

export const metadata: Metadata = { title: "Detalhe do produto" };

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;
  const id = productId?.trim();
  if (!id) {
    notFound();
  }

  const server = await getServerContainer();

  let product;
  try {
    product = await server.products.getById(id);
  } catch (error) {
    if (isAppError(error) && (error.kind === "not-found" || error.kind === "validation")) {
      notFound();
    }
    throw error;
  }

  let reviews: Page<Review> = { content: [], currentPage: 0, pageSize: 20, totalPages: 0, totalElements: 0 };
  let reviewsUnavailable = false;
  try {
    reviews = await server.reviews.listByProduct(id, 0, 20);
  } catch {
    reviewsUnavailable = true;
  }

  return (
    <ProductDetailView
      product={product}
      reviews={reviews}
      reviewsUnavailable={reviewsUnavailable}
    />
  );
}
