import type { ProductSort } from "@/domain/entities/product";

const sortOptions: Array<{ value: ProductSort; label: string }> = [
  { value: "-createdAt", label: "Mais recentes" },
  { value: "price", label: "Menor preço" },
  { value: "-price", label: "Maior preço" },
  { value: "name", label: "Nome A-Z" },
  { value: "-name", label: "Nome Z-A" },
];

export function SortSelect({
  value,
  onChange,
}: {
  value: ProductSort;
  onChange: (value: ProductSort) => void;
}) {
  return (
    <label className="text-slate-600 flex items-center gap-2 text-sm">
      <span className="whitespace-nowrap">Ordenar por</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as ProductSort)}
        className="border-slate-300 text-slate-900 focus-visible:border-brand-500 focus-visible:ring-brand-500/30 h-9 rounded-lg border bg-white px-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
      >
        {sortOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
