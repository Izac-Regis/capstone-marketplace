"use client";

import { useState } from "react";
import { useCategories } from "@/presentation/viewmodels/use-categories";
import { RatingStars } from "@/presentation/components/rating-stars";
import { StarRatingInput } from "@/presentation/components/star-rating-input";
import { formatCurrencyBRL } from "@/presentation/lib/format";

interface FilterModalProps {
  onClose: () => void;
  selectedCategory: string | null;
  onCategoryChange: (category: string | null) => void;
  minPrice: number | null;
  maxPrice: number | null;
  onPriceChange: (min: number | null, max: number | null) => void;
  minRating: number | null;
  onRatingChange: (rating: number | null) => void;
  onReset: () => void;
}

const MIN_LIMIT = 0;
const MAX_LIMIT = 5000;

export function FilterModal({
  onClose,
  selectedCategory,
  onCategoryChange,
  minPrice,
  maxPrice,
  onPriceChange,
  minRating,
  onRatingChange,
  onReset,
}: FilterModalProps) {
  const { categories, isLoading } = useCategories();
  const [localCategory, setLocalCategory] = useState<string | null>(selectedCategory);
  const [localMin, setLocalMin] = useState<number>(minPrice ?? MIN_LIMIT);
  const [localMax, setLocalMax] = useState<number>(maxPrice ?? MAX_LIMIT);
  const [localRating, setLocalRating] = useState<number | null>(minRating);
  const [previousFilters, setPreviousFilters] = useState({
    selectedCategory,
    minPrice,
    maxPrice,
    minRating,
  });

  if (
    previousFilters.selectedCategory !== selectedCategory ||
    previousFilters.minPrice !== minPrice ||
    previousFilters.maxPrice !== maxPrice ||
    previousFilters.minRating !== minRating
  ) {
    setPreviousFilters({ selectedCategory, minPrice, maxPrice, minRating });
    setLocalCategory(selectedCategory);
    setLocalMin(minPrice ?? MIN_LIMIT);
    setLocalMax(maxPrice ?? MAX_LIMIT);
    setLocalRating(minRating);
  }

  const handleApply = () => {
    onCategoryChange(localCategory);
    const effectiveMin = localMin <= MIN_LIMIT ? null : localMin;
    const effectiveMax = localMax >= MAX_LIMIT ? null : localMax;
    onPriceChange(effectiveMin, effectiveMax);
    onRatingChange(localRating);
    onClose();
  };

  const handleReset = () => {
    setLocalCategory(null);
    setLocalMin(MIN_LIMIT);
    setLocalMax(MAX_LIMIT);
    setLocalRating(null);
    onReset();
    onClose();
  };

  const handleMinChange = (val: number) => {
    const safe = Number.isFinite(val) ? val : MIN_LIMIT;
    const clamped = Math.max(MIN_LIMIT, Math.min(safe, localMax));
    setLocalMin(clamped);
  };

  const handleMaxChange = (val: number) => {
    const safe = Number.isFinite(val) ? val : MAX_LIMIT;
    const clamped = Math.min(MAX_LIMIT, Math.max(safe, localMin));
    setLocalMax(clamped);
  };

  const minPercent = ((localMin - MIN_LIMIT) / (MAX_LIMIT - MIN_LIMIT)) * 100;
  const maxPercent = ((localMax - MIN_LIMIT) / (MAX_LIMIT - MIN_LIMIT)) * 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4">
          <h2 className="text-xl font-bold text-slate-900">Filtros</h2>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              Limpar filtros
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="flex size-7 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-700"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="py-3">
          <label className="mb-3 block text-xs font-semibold text-slate-700">Categoria</label>
          {isLoading ? (
            <p className="text-xs text-slate-500">Carregando categorias...</p>
          ) : categories.length === 0 ? (
            <p className="text-xs text-slate-500">Nenhuma categoria disponível.</p>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {categories.map((cat) => {
                const isSelected = localCategory?.toLowerCase() === cat.name.toLowerCase();

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setLocalCategory(isSelected ? null : cat.name)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition active:scale-95 ${
                      isSelected
                        ? "bg-[#3B82F6] text-white shadow-md"
                        : "border border-blue-400 bg-white text-blue-600 hover:bg-blue-50"
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="my-4 border-b border-slate-100" />

        <div className="py-2">
          <div className="mb-4 flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700">Preço (R$)</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={localMin}
                onChange={(e) => handleMinChange(Number(e.target.value))}
                className="w-20 rounded-md border border-slate-200 px-2 py-1 text-center text-xs font-semibold text-slate-800 outline-none focus:border-blue-500"
              />
              <span className="text-xs text-slate-400">—</span>
              <input
                type="number"
                value={localMax}
                onChange={(e) => handleMaxChange(Number(e.target.value))}
                className="w-20 rounded-md border border-slate-200 px-2 py-1 text-center text-xs font-semibold text-slate-800 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="relative h-16 w-full overflow-hidden px-2">
            <svg
              className="h-full w-full"
              viewBox="0 0 300 70"
              preserveAspectRatio="none"
              fill="none"
            >
              <path
                d="M 0 65 Q 40 60, 70 45 T 140 10 T 210 50 T 300 65 L 300 70 L 0 70 Z"
                fill="#EBF2FE"
              />
              <defs>
                <clipPath id="price-clip">
                  <rect
                    x={`${(minPercent / 100) * 300}`}
                    y="0"
                    width={`${Math.max(0, ((maxPercent - minPercent) / 100) * 300)}`}
                    height="70"
                  />
                </clipPath>
              </defs>
              <path
                d="M 0 65 Q 40 60, 70 45 T 140 10 T 210 50 T 300 65 L 300 70 L 0 70 Z"
                fill="#D4E4FC"
                clipPath="url(#price-clip)"
              />
              <path
                d="M 0 65 Q 40 60, 70 45 T 140 10 T 210 50 T 300 65"
                stroke="#A8C7FA"
                strokeWidth="1.5"
                fill="none"
              />
            </svg>
          </div>

          <div className="relative mt-2 px-2 pb-6">
            <div className="relative h-1 w-full rounded-full bg-slate-200">
              <div
                className="absolute h-full rounded-full bg-blue-600"
                style={{
                  left: `${minPercent}%`,
                  width: `${Math.max(0, maxPercent - minPercent)}%`,
                }}
              />
            </div>

            <input
              type="range"
              min={MIN_LIMIT}
              max={MAX_LIMIT}
              value={localMin}
              onChange={(e) => handleMinChange(Number(e.target.value))}
              className="pointer-events-none absolute -top-1 left-2 h-3 w-[calc(100%-1rem)] cursor-pointer appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-blue-600 [&::-webkit-slider-thumb]:shadow-md"
            />
            <input
              type="range"
              min={MIN_LIMIT}
              max={MAX_LIMIT}
              value={localMax}
              onChange={(e) => handleMaxChange(Number(e.target.value))}
              className="pointer-events-none absolute -top-1 left-2 h-3 w-[calc(100%-1rem)] cursor-pointer appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-blue-600 [&::-webkit-slider-thumb]:shadow-md"
            />

            <div className="mt-3 flex justify-between text-[11px] font-semibold text-slate-500">
              <span className="rounded bg-blue-50 px-2 py-0.5 text-blue-700">
                {formatCurrencyBRL(localMin)}
              </span>
              <span className="rounded bg-blue-50 px-2 py-0.5 text-blue-700">
                {formatCurrencyBRL(localMax)}
              </span>
            </div>
          </div>
        </div>

        <div className="my-2 border-b border-slate-100" />

        <div className="py-2">
          <label className="mb-2 block text-xs font-semibold text-slate-700">Avaliação</label>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <StarRatingInput
              value={localRating}
              onChange={setLocalRating}
              clearable
              label="Filtrar por nota mínima"
            />
            <div className="flex items-center gap-2">
              <RatingStars value={localRating ?? 0} size="sm" />
              <span className="text-xs text-slate-500">
                {localRating === null ? "Qualquer nota" : `a partir de ${localRating} estrelas`}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <button
            type="button"
            onClick={handleApply}
            className="w-full rounded-2xl bg-[#3B82F6] py-3 text-sm font-semibold text-white shadow-md transition hover:bg-blue-700 active:scale-[0.98]"
          >
            Aplicar filtros
          </button>
        </div>
      </div>
    </div>
  );
}

