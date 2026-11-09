"use client";

import { useEffect, useState } from "react";

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCategory: string | null;
  onCategoryChange: (category: string | null) => void;
  minPrice: number | null;
  maxPrice: number | null;
  onPriceChange: (min: number | null, max: number | null) => void;
  onReset: () => void;
}

const BRANDS = ["Adidas", "Asics", "New Balance", "Nike", "Under Armour"];

const MIN_LIMIT = 0;
const MAX_LIMIT = 500;

export function FilterModal({
  isOpen,
  onClose,
  selectedCategory,
  onCategoryChange,
  minPrice,
  maxPrice,
  onPriceChange,
  onReset,
}: FilterModalProps) {
  const [localCategory, setLocalCategory] = useState<string | null>(selectedCategory);
  const [localMin, setLocalMin] = useState<number>(minPrice ?? 90);
  const [localMax, setLocalMax] = useState<number>(maxPrice ?? 200);

  useEffect(() => {
    setLocalCategory(selectedCategory);
  }, [selectedCategory]);

  useEffect(() => {
    setLocalMin(minPrice ?? 90);
    setLocalMax(maxPrice ?? 200);
  }, [minPrice, maxPrice]);

  if (!isOpen) return null;

  const handleApply = () => {
    onCategoryChange(localCategory);
    onPriceChange(localMin, localMax);
    onClose();
  };

  const handleReset = () => {
    setLocalCategory(null);
    setLocalMin(MIN_LIMIT);
    setLocalMax(MAX_LIMIT);
    onReset();
    onClose();
  };

  const handleMinChange = (val: number) => {
    const clamped = Math.max(MIN_LIMIT, Math.min(val, localMax));
    setLocalMin(clamped);
  };

  const handleMaxChange = (val: number) => {
    const clamped = Math.min(MAX_LIMIT, Math.max(val, localMin));
    setLocalMax(clamped);
  };

  // Porcentagens para o slider duplo e gráfico
  const minPercent = ((localMin - MIN_LIMIT) / (MAX_LIMIT - MIN_LIMIT)) * 100;
  const maxPercent = ((localMax - MIN_LIMIT) / (MAX_LIMIT - MIN_LIMIT)) * 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        {/* Cabeçalho */}
        <div className="flex items-center justify-between pb-4">
          <h2 className="text-xl font-bold text-slate-900">Filter</h2>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              Reset Filters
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

        {/* Seção 1: Brand / Category */}
        <div className="py-3">
          <label className="mb-3 block text-xs font-semibold text-slate-700">Brand</label>
          <div className="flex flex-wrap gap-2.5">
            {BRANDS.map((brand) => {
              const isSelected = localCategory?.toLowerCase() === brand.toLowerCase();

              return (
                <button
                  key={brand}
                  type="button"
                  onClick={() => setLocalCategory(isSelected ? null : brand)}
                  className={`rounded-full px-5 py-2 text-xs font-semibold transition active:scale-95 ${
                    isSelected
                      ? "bg-[#3B82F6] text-white shadow-md"
                      : "border border-blue-400 bg-white text-blue-600 hover:bg-blue-50"
                  }`}
                >
                  {brand}
                </button>
              );
            })}
          </div>
        </div>

        <div className="my-4 border-b border-slate-100" />

        {/* Seção 2: Price (USD) */}
        <div className="py-2">
          <div className="mb-4 flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700">Price (USD)</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={localMin}
                onChange={(e) => handleMinChange(Number(e.target.value))}
                className="w-16 rounded-md border border-slate-200 px-2 py-1 text-center text-xs font-semibold text-slate-800 outline-none focus:border-blue-500"
              />
              <span className="text-xs text-slate-400">—</span>
              <input
                type="number"
                value={localMax}
                onChange={(e) => handleMaxChange(Number(e.target.value))}
                className="w-16 rounded-md border border-slate-200 px-2 py-1 text-center text-xs font-semibold text-slate-800 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Gráfico de Distribuição SVG (Figma 14) */}
          <div className="relative h-16 w-full overflow-hidden px-2">
            <svg
              className="h-full w-full"
              viewBox="0 0 300 70"
              preserveAspectRatio="none"
              fill="none"
            >
              {/* Curva suave */}
              <path
                d="M 0 65 Q 40 60, 70 45 T 140 10 T 210 50 T 300 65 L 300 70 L 0 70 Z"
                fill="#EBF2FE"
              />
              {/* Área selecionada destacada */}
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

          {/* Range Slider Duplo com handles interativos */}
          <div className="relative mt-2 px-2 pb-6">
            <div className="relative h-1 w-full rounded-full bg-slate-200">
              {/* Barra azul ativa */}
              <div
                className="absolute h-full rounded-full bg-blue-600"
                style={{
                  left: `${minPercent}%`,
                  width: `${Math.max(0, maxPercent - minPercent)}%`,
                }}
              />
            </div>

            {/* Inputs de Range sobrepostos */}
            <input
              type="range"
              min={MIN_LIMIT}
              max={MAX_LIMIT}
              value={localMin}
              onChange={(e) => handleMinChange(Number(e.target.value))}
              className="pointer-events-none absolute -top-1 left-2 h-3 w-[calc(100%-1rem)] appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-blue-600 [&::-webkit-slider-thumb]:shadow-md cursor-pointer"
            />
            <input
              type="range"
              min={MIN_LIMIT}
              max={MAX_LIMIT}
              value={localMax}
              onChange={(e) => handleMaxChange(Number(e.target.value))}
              className="pointer-events-none absolute -top-1 left-2 h-3 w-[calc(100%-1rem)] appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-blue-600 [&::-webkit-slider-thumb]:shadow-md cursor-pointer"
            />

            {/* Indicadores de valor abaixo dos thumbs */}
            <div className="mt-3 flex justify-between text-[11px] font-semibold text-slate-500">
              <span className="rounded bg-blue-50 px-2 py-0.5 text-blue-700">
                ${localMin}
              </span>
              <span className="rounded bg-blue-50 px-2 py-0.5 text-blue-700">
                ${localMax}
              </span>
            </div>
          </div>
        </div>

        <div className="my-2 border-b border-slate-100" />

        {/* Seção 3: Ratings */}
        <div className="py-2">
          <label className="mb-2 block text-xs font-semibold text-slate-700">Ratings</label>
          <div className="flex items-center gap-1 text-blue-600">
            {[1, 2, 3, 4].map((star) => (
              <span key={star} className="text-base">★</span>
            ))}
            <span className="text-base text-slate-300">★</span>
          </div>
        </div>

        {/* Botão Aplicar */}
        <div className="mt-5">
          <button
            type="button"
            onClick={handleApply}
            className="w-full rounded-2xl bg-[#3B82F6] py-3 text-sm font-semibold text-white shadow-md transition hover:bg-blue-700 active:scale-98"
          >
            Aplicar Filtros
          </button>
        </div>
      </div>
    </div>
  );
}

