import { Input } from "@/presentation/components/ui/input";
import { Skeleton } from "@/presentation/components/ui/skeleton";

export interface CategoryFilterProps {
  categories: string[];
  isLoading: boolean;
  value: string;
  onChange: (value: string) => void;
  idPrefix: string;
}

export function CategoryFilter({
  categories,
  isLoading,
  value,
  onChange,
  idPrefix,
}: CategoryFilterProps) {
  if (isLoading) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-4/5" />
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <Input
        id={`${idPrefix}-category`}
        label="Categoria"
        placeholder="Ex.: calçados"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }

  const groupName = `${idPrefix}-category`;

  return (
    <fieldset className="space-y-2">
      <legend className="text-slate-900 text-sm font-semibold">Categoria</legend>

      <div className="space-y-0.5">
        <FilterOption
          name={groupName}
          label="Todas as categorias"
          checked={value === ""}
          onChange={() => onChange("")}
        />

        {categories.map((category) => (
          <FilterOption
            key={category}
            name={groupName}
            label={category}
            checked={value === category}
            onChange={() => onChange(category)}
          />
        ))}
      </div>
    </fieldset>
  );
}

function FilterOption({
  name,
  label,
  checked,
  onChange,
}: {
  name: string;
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="text-slate-700 hover:bg-slate-50 flex cursor-pointer items-center gap-2 rounded-lg px-1 py-1.5 text-sm">
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        className="accent-brand-600 size-4"
      />
      <span>{label}</span>
    </label>
  );
}
