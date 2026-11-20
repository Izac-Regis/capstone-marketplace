import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="mx-auto max-w-xl space-y-4 px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold text-slate-900">Produto não encontrado</h1>
      <p className="text-sm text-slate-600">
        O produto solicitado não existe, foi inativado ou o identificador é inválido.
      </p>
      <Link href="/" className="text-brand-600 hover:text-brand-700 text-sm font-medium">
        ← Voltar ao catálogo
      </Link>
    </div>
  );
}
