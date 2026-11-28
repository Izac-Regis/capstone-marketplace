"use client";

import Link from "next/link";
import { useState } from "react";
import type { Page } from "@/domain/entities/common";
import type { Product } from "@/domain/entities/product";
import type { Review } from "@/domain/entities/review";
import { ProductImageCarousel } from "@/presentation/components/product-image-carousel";
import { RatingStars } from "@/presentation/components/rating-stars";
import { StarRatingInput } from "@/presentation/components/star-rating-input";
import { getErrorMessage } from "@/presentation/lib/error-message";
import { formatCurrencyBRL } from "@/presentation/lib/format";
import { useSession } from "@/presentation/viewmodels/use-session";
import { useAddToCart } from "@/presentation/viewmodels/use-add-to-cart";
import { useProductFavorite } from "@/presentation/viewmodels/use-product-favorite";
import { useCreateReview } from "@/presentation/viewmodels/use-create-review";
import { useReviewRelevance } from "@/presentation/viewmodels/use-review-relevance";

interface ProductDetailViewProps {
  product: Product;
  reviews: Page<Review>;
  reviewsUnavailable?: boolean;
}

export function ProductDetailView({
  product,
  reviews,
  reviewsUnavailable = false,
}: ProductDetailViewProps) {
  const { isAuthenticated } = useSession();
  const { addToCart, isAdding, error: cartError, isSuccess: cartSuccess, reset: resetCart } =
    useAddToCart();
  const { isFavorited, toggle, isToggling, error: favoriteError } = useProductFavorite(product.id, isAuthenticated);
  const {
    createReview,
    isSubmitting,
    error: reviewError,
    isSuccess: reviewSuccess,
    reset: resetReview,
  } = useCreateReview(product.id);
  const {
    toggleRelevance,
    pendingReviewId,
    error: relevanceError,
    reset: resetRelevance,
  } = useReviewRelevance();

  const [quantity, setQuantity] = useState(1);
  const [nota, setNota] = useState(5);
  const [comment, setComment] = useState("");
  const [localReviews, setLocalReviews] = useState<Review[]>(reviews.content ?? []);
  const [relevantVotes, setRelevantVotes] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(
      (reviews.content ?? [])
        .filter((review) => review.votedByUser)
        .map((review) => [review.id, true]),
    ),
  );

  const price = formatCurrencyBRL(Number(product.price));
  const outOfStock = (product.stock ?? 0) <= 0;
  const inactive = product.isActive === false;

  const handleAddToCart = async () => {
    resetCart();
    if (!isAuthenticated) return;
    try {
      await addToCart({ productId: product.id, quantity });
    } catch {
      // erro exposto via cartError
    }
  };

  const handleToggleFavorite = async () => {
    if (!isAuthenticated) return;
    try {
      await toggle();
    } catch {
      // erro exposto via favoriteError
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    resetReview();
    if (!isAuthenticated) return;
    try {
      const created = await createReview({ nota, comment: comment.trim() || null });
      setLocalReviews((prev) => [created, ...prev]);
      setComment("");
      setNota(5);
    } catch {
      // erro exposto via reviewError
    }
  };

  const handleToggleRelevance = async (reviewId: string) => {
    resetRelevance();
    if (!isAuthenticated) return;
    const currentlyRelevant = Boolean(relevantVotes[reviewId]);
    try {
      const result = await toggleRelevance({ reviewId, currentlyRelevant });
      setRelevantVotes((prev) => ({ ...prev, [reviewId]: result.nextRelevant }));
      setLocalReviews((prev) =>
        prev.map((item) => {
          if (item.id !== reviewId) return item;
          const base = item.relevant ?? 0;
          const nextCount = result.nextRelevant ? base + 1 : Math.max(0, base - 1);
          return { ...item, relevant: nextCount };
        }),
      );
    } catch {
      // erro exposto via relevanceError
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-6">
      <Link href="/" className="text-sm font-medium text-blue-600 hover:text-blue-800">
        ← Voltar ao catálogo
      </Link>

      <section className="grid gap-8 md:grid-cols-2">
        <div className="h-80 overflow-hidden rounded-2xl bg-slate-100">
          <ProductImageCarousel
            images={product.images}
            alt={product.name}
            label="Sem imagem"
            imageClassName="object-contain p-6"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>

        <div className="space-y-4">
          <div>
            {product.category ? (
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">{product.category}</p>
            ) : null}
            <h1 className="mt-1 text-2xl font-bold text-slate-900">{product.name}</h1>
            <p className="mt-2 text-sm text-slate-600">{product.description || "Sem descrição."}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <RatingStars value={product.ratingAverage ?? 0} size="sm" showValue />
              <span className="text-xs text-slate-500">
                {product.ratingCount && product.ratingCount > 0
                  ? `(${product.ratingCount} ${product.ratingCount === 1 ? "avaliação" : "avaliações"})`
                  : "Sem avaliações"}
              </span>
            </div>
          </div>

          <div className="space-y-1 text-sm text-slate-700">
            <p><span className="font-semibold">Preço:</span> {price}</p>
            <p><span className="font-semibold">Estoque:</span> {product.stock}</p>
            <p>
              <span className="font-semibold">Vendedor:</span>{" "}
              {product.seller?.name || product.seller?.id || "—"}
            </p>
            <p>
              <span className="font-semibold">Status:</span>{" "}
              <span className={inactive ? "text-red-600" : "text-emerald-700"}>
                {inactive ? "Inativo" : "Ativo"}
              </span>
            </p>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 p-4">
            <h2 className="text-sm font-semibold text-slate-900">Carrinho</h2>
            {inactive || outOfStock ? (
              <p className="text-sm text-amber-700">
                {inactive ? "Produto inativo, indisponível para compra." : "Produto sem estoque."}
              </p>
            ) : !isAuthenticated ? (
              <p className="text-sm text-slate-600">
                <Link href="/login" className="font-medium text-blue-600 hover:underline">Entre</Link> para adicionar ao carrinho.
              </p>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <label className="text-sm text-slate-700">
                  Quantidade
                  <input
                    type="number"
                    min={1}
                    max={Math.max(1, product.stock)}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                    className="ml-2 w-20 rounded-md border border-slate-300 px-2 py-1 text-sm"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={isAdding}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {isAdding ? "Adicionando..." : "Adicionar ao carrinho"}
                </button>
              </div>
            )}
            {cartSuccess ? <p className="text-sm text-emerald-700">Produto adicionado ao carrinho.</p> : null}
            {cartError ? <p className="text-sm text-red-700">{getErrorMessage(cartError)}</p> : null}
          </div>

          <div className="space-y-2 rounded-xl border border-slate-200 p-4">
            <h2 className="text-sm font-semibold text-slate-900">Favoritos</h2>
            {!isAuthenticated ? (
              <p className="text-sm text-slate-600">
                <Link href="/login" className="font-medium text-blue-600 hover:underline">Entre</Link> para favoritar este produto.
              </p>
            ) : (
              <button
                type="button"
                onClick={handleToggleFavorite}
                disabled={isToggling}
                className={`rounded-lg px-4 py-2 text-sm font-semibold ${isFavorited ? "bg-pink-100 text-pink-700 hover:bg-pink-200" : "bg-slate-100 text-slate-700 hover:bg-slate-200"} disabled:opacity-60`}
              >
                {isToggling ? "Atualizando..." : isFavorited ? "Remover dos favoritos" : "Adicionar aos favoritos"}
              </button>
            )}
            {favoriteError ? <p className="text-sm text-red-700">{getErrorMessage(favoriteError)}</p> : null}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Avaliações</h2>
        {reviewsUnavailable ? (
          <p className="text-sm text-amber-700">Não foi possível carregar as avaliações no momento.</p>
        ) : null}

        {isAuthenticated ? (
          <form onSubmit={handleSubmitReview} className="space-y-3 rounded-xl border border-slate-200 p-4">
            <h3 className="text-sm font-semibold text-slate-900">Escrever avaliação</h3>
            <div className="flex flex-wrap gap-3">
              <div>
                <p className="mb-1 text-sm text-slate-700">Nota</p>
                <StarRatingInput
                  value={nota}
                  onChange={(value) => setNota(value ?? 5)}
                  label="Selecione a nota da avaliação"
                />
              </div>
            </div>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Comentário (opcional)"
              className="w-full rounded-md border border-slate-300 p-2 text-sm"
              rows={3}
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60"
            >
              {isSubmitting ? "Enviando..." : "Enviar avaliação"}
            </button>
            {reviewSuccess ? <p className="text-sm text-emerald-700">Avaliação enviada.</p> : null}
            {reviewError ? <p className="text-sm text-red-700">{getErrorMessage(reviewError)}</p> : null}
          </form>
        ) : (
          <p className="text-sm text-slate-600">
            <Link href="/login" className="font-medium text-blue-600 hover:underline">Entre</Link> para publicar uma avaliação.
          </p>
        )}

        {relevanceError ? (
          <p className="text-sm text-red-700">{getErrorMessage(relevanceError)}</p>
        ) : null}

        {localReviews.length === 0 ? (
          <p className="text-sm text-slate-500">Ainda não há avaliações para este produto.</p>
        ) : (
          <ul className="space-y-3">
            {localReviews.map((review) => {
              const isMarkedRelevant = Boolean(relevantVotes[review.id]);
              const isUpdatingRelevance = pendingReviewId === review.id;
              return (
                <li key={review.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">{review.author?.name || "Usuário"}</p>
                    <RatingStars value={review.rate} size="sm" />
                  </div>
                  {review.comment ? <p className="mt-1 text-sm text-slate-700">{review.comment}</p> : null}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-slate-500">Relevância: {review.relevant ?? 0}</p>
                    {isAuthenticated ? (
                      <button
                        type="button"
                        onClick={() => void handleToggleRelevance(review.id)}
                        disabled={isUpdatingRelevance}
                        className={`rounded-lg px-3 py-1 text-xs font-semibold transition disabled:opacity-60 ${
                          isMarkedRelevant
                            ? "bg-blue-100 text-blue-800 hover:bg-blue-200"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        {isUpdatingRelevance
                          ? "Atualizando..."
                          : isMarkedRelevant
                            ? "Remover relevância"
                            : "Marcar como relevante"}
                      </button>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
