import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/presentation/components/ui/card";

export interface PlaceholderPageProps {
  title: string;
  description: string;
  route: string;
  checklist?: string[];
}

export function PlaceholderPage({
  title,
  description,
  route,
  checklist = [],
}: PlaceholderPageProps) {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-brand-600 text-xs font-semibold uppercase tracking-wide">
          Página em construção
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">{description}</p>
        <code className="mt-3 inline-block rounded bg-slate-100 px-2 py-1 text-xs text-slate-700">
          {route}
        </code>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Próximos passos</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
            {checklist.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-slate-500">
            Consulte o passo a passo em{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">frontend/README.md</code>.
          </p>
        </CardContent>
      </Card>

      <Link href="/" className="text-brand-600 hover:text-brand-700 text-sm font-medium">
        ← Voltar para o início
      </Link>
    </div>
  );
}
