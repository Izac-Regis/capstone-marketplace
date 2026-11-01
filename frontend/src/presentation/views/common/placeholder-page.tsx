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
        <p className="text-brand-600 text-xs font-semibold tracking-wide uppercase">
          Estrutura base
        </p>
        <h1 className="text-slate-900 mt-1 text-2xl font-semibold">{title}</h1>
        <p className="text-slate-600 mt-2 max-w-2xl text-sm">{description}</p>
        <code className="text-slate-700 mt-3 inline-block rounded bg-slate-100 px-2 py-1 text-xs">
          {route}
        </code>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>O que implementar aqui</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="text-slate-600 list-disc space-y-1 pl-5 text-sm">
            {checklist.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="text-slate-500 mt-4 text-sm">
            Passo a passo em{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">frontend/README.md</code>.
          </p>
        </CardContent>
      </Card>

      <Link href="/" className="text-brand-600 hover:text-brand-700 text-sm font-medium">
        ← Voltar para a home
      </Link>
    </div>
  );
}
