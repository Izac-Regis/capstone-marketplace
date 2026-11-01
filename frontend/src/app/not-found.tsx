import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <p className="text-brand-600 text-sm font-semibold">404</p>
      <h1 className="text-slate-900 mt-1 text-2xl font-semibold">Página não encontrada</h1>
      <p className="text-slate-600 mt-2 text-sm">A rota acessada não existe.</p>
      <Link
        href="/"
        className="text-brand-600 hover:text-brand-700 mt-6 inline-block text-sm font-medium"
      >
        ← Voltar para a home
      </Link>
    </div>
  );
}
