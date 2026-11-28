"use client";

import { PRODUCT_CATEGORIES } from "@/presentation/validation/product";
import { cn } from "@/presentation/lib/cn";

export interface CategorySelectorProps {
  value?: string;
  onChange: (categoryId: string) => void;
  error?: string;
}

export function CategorySelector({ value, onChange, error }: CategorySelectorProps) {
  const getIcon = (id: string) => {
    switch (id) {
      case "eletronicos":
        return (
          <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
        );
      case "camisas":
        return (
          <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M7 4l3 3h4l3-3 4 3-2 5v9H5V12L3 7l4-3z"
            />
          </svg>
        );
      case "calcados":
        return (
          <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 17l2-7 4-1 3 4 5-2 4 4v2H3z"
            />
          </svg>
        );
      case "bones":
        return (
          <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 14a8 8 0 0116 0v2H4v-2zm16 2h3a1 1 0 011 1v1H12"
            />
          </svg>
        );
      case "acessorios":
        return (
          <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        );
      default:
        return (
          <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
            />
          </svg>
        );
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-slate-700">
          Tipo do Produto <span className="text-red-500">*</span>
        </label>
        <span className="text-xs text-slate-400">Escolha uma categoria</span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {PRODUCT_CATEGORIES.map((cat) => {
          const isSelected = value === cat.id;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onChange(cat.id)}
              className={cn(
                "flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-all",
                isSelected
                  ? "border-brand-600 bg-brand-50/70 text-brand-900 ring-2 ring-brand-500/20 shadow-xs"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50",
              )}
            >
              <div
                className={cn(
                  "flex size-8 items-center justify-center rounded-lg transition-colors",
                  isSelected ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-600",
                )}
              >
                {getIcon(cat.id)}
              </div>
              <div className="mt-1">
                <div className="text-xs font-semibold">{cat.label}</div>
                <div className="text-[10px] text-slate-400 line-clamp-1">{cat.description}</div>
              </div>
            </button>
          );
        })}
      </div>

      {error ? (
        <p className="text-xs font-medium text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}
