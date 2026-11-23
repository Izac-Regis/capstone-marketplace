import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <p className="text-sm font-semibold text-brand-600">404</p>
      <h1 className="mt-1 text-2xl font-semibold text-slate-900">Página não encontrada</h1>
      <p className="mt-2 text-sm text-slate-600">A rota acessada não existe.</p>
      <Link
        href="/"
        className="mt-6 inline-block text-sm font-medium text-brand-600 hover:text-brand-700"
      >
        ← Voltar para o início
      </Link>
    </div>
  );
}
