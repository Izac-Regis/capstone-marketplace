import { Input } from "@/presentation/components/ui/input";
import type {
  ProductFilterDraft,
  ProductFilterErrors,
} from "@/presentation/viewmodels/use-product-filters";

export interface PriceRangeFilterProps {
  draft: ProductFilterDraft;
  errors: ProductFilterErrors;
  onChange: (field: "minPrice" | "maxPrice", value: string) => void;
  idPrefix: string;
}

export function PriceRangeFilter({
  draft,
  errors,
  onChange,
  idPrefix,
}: PriceRangeFilterProps) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-slate-900 text-sm font-semibold">Preço (R$)</legend>

      <div className="grid grid-cols-2 gap-2">
        <Input
          id={`${idPrefix}-min-price`}
          label="Mínimo"
          name={`${idPrefix}-min-price`}
          inputMode="decimal"
          placeholder="0"
          value={draft.minPrice}
          error={errors.minPrice}
          onChange={(event) => onChange("minPrice", event.target.value)}
        />
        <Input
          id={`${idPrefix}-max-price`}
          label="Máximo"
          name={`${idPrefix}-max-price`}
          inputMode="decimal"
          placeholder="1000"
          value={draft.maxPrice}
          error={errors.maxPrice}
          onChange={(event) => onChange("maxPrice", event.target.value)}
        />
      </div>

      <p className="text-slate-500 text-xs">Intervalo inclusivo, em reais.</p>
    </fieldset>
  );
}
