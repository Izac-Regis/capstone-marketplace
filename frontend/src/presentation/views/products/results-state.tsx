import { Alert } from "@/presentation/components/ui/alert";
import { Button } from "@/presentation/components/ui/button";

export function ProductsEmptyState({
  hasFilters,
  onClear,
}: {
  hasFilters: boolean;
  onClear: () => void;
}) {
  return (
    <div className="border-slate-300 rounded-xl border border-dashed bg-white px-6 py-16 text-center">
      <h2 className="text-slate-900 text-lg font-semibold">Nenhum produto encontrado</h2>
      <p className="text-slate-600 mt-2 text-sm">
        {hasFilters
          ? "Tente ajustar ou limpar os filtros aplicados."
          : "Não há produtos disponíveis no momento."}
      </p>
      {hasFilters ? (
        <Button className="mt-5" variant="secondary" onClick={onClear}>
          Limpar filtros
        </Button>
      ) : null}
    </div>
  );
}

export function ProductsErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <Alert
      tone="error"
      title="Não foi possível carregar os produtos"
      action={
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Tentar novamente
        </Button>
      }
    >
      {message}
    </Alert>
  );
}
